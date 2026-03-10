export function createTestClip(
  context: AudioContext,
  seconds = 4,
  sampleRate = 44_100,
): AudioBuffer {
  const frameCount = seconds * sampleRate;
  const buffer = context.createBuffer(2, frameCount, sampleRate);

  for (let channel = 0; channel < buffer.numberOfChannels; channel += 1) {
    const data = buffer.getChannelData(channel);

    for (let i = 0; i < frameCount; i += 1) {
      const t = i / sampleRate;

      const groove = Math.sin(2 * Math.PI * 2 * t) > 0.2 ? 1 : 0.45;
      const bass = Math.sin(2 * Math.PI * 95 * t) * 0.2;
      const lowMid = Math.sin(2 * Math.PI * 420 * t) * 0.13;
      const mid = Math.sin(2 * Math.PI * 1400 * t) * 0.1;
      const high = Math.sin(2 * Math.PI * 6200 * t) * 0.08;

      const pseudoNoise = (Math.sin(2 * Math.PI * 1777 * t) + Math.sin(2 * Math.PI * 3331 * t)) * 0.03;
      const channelOffset = channel === 0 ? 1 : 0.95;

      data[i] = (bass + lowMid + mid + high + pseudoNoise) * groove * channelOffset;
    }
  }

  return buffer;
}
