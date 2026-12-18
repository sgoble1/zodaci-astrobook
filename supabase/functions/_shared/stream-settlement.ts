// Passes a provider stream through to the caller and reports, exactly once, whether it finished or was cut short.
// The customer is only charged for a finished stream; an interrupted one is recorded as provider spend without a charge.
export type StreamEnd = { onComplete: () => Promise<void> | void; onInterrupted: (why: "error" | "cancelled" | "incomplete") => Promise<void> | void; marker?: string[] };

export function trackStream(body: ReadableStream<Uint8Array>, end: StreamEnd): ReadableStream<Uint8Array> {
  const reader = body.getReader(); const dec = new TextDecoder();
  let done = false; let seen = !end.marker?.length; let carry = "";
  const finish = async (fn: () => Promise<void> | void) => { if (done) return; done = true; try { await fn(); } catch (e) { console.error("stream settlement failed", e instanceof Error ? e.name : "unknown"); } };
  return new ReadableStream<Uint8Array>({
    async pull(controller) {
      try {
        const { value, done: ended } = await reader.read();
        if (ended) {
          await finish(() => seen ? end.onComplete() : end.onInterrupted("incomplete"));
          controller.close(); return;
        }
        if (!seen && end.marker) {
          // Markers can straddle chunks, so keep a short tail; large image payloads are never buffered.
          const text = carry + dec.decode(value, { stream: true });
          if (end.marker.some(m => text.includes(m))) seen = true; else carry = text.slice(-64);
        }
        controller.enqueue(value);
      } catch (e) {
        await finish(() => end.onInterrupted("error"));
        controller.error(e);
      }
    },
    async cancel(reason) {
      await finish(() => end.onInterrupted("cancelled"));
      await reader.cancel(reason).catch(() => {});
    },
  });
}
/** A finished image response. Streams must reach their completion event (partial images also carry image data); a plain JSON answer must contain the image field. */
export const imageDone = (streaming: boolean) => streaming ? ["image_generation.completed"] : ['"b64_json"'];
