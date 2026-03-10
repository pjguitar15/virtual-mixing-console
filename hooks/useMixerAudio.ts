'use client';

import { useCallback, useEffect, useRef, useState } from 'react';

import { createTestClip } from '@/lib/audio/createTestClip';

type MixerNodes = {
  audioContext: AudioContext | null;
  gainNode: GainNode | null;
  eqHighNode: BiquadFilterNode | null;
  eqMidNode: BiquadFilterNode | null;
  eqLowNode: BiquadFilterNode | null;
  panNode: StereoPannerNode | null;
  faderNode: GainNode | null;
  splitterNode: ChannelSplitterNode | null;
  leftAnalyserNode: AnalyserNode | null;
  rightAnalyserNode: AnalyserNode | null;
  sourceNode: AudioBufferSourceNode | null;
  clipBuffer: AudioBuffer | null;
};

type SpeakerLevels = {
  left: number;
  right: number;
};

function readRms(analyser: AnalyserNode): number {
  const data = new Uint8Array(analyser.fftSize);
  analyser.getByteTimeDomainData(data);

  let sumSquares = 0;
  for (let i = 0; i < data.length; i += 1) {
    const centered = (data[i] - 128) / 128;
    sumSquares += centered * centered;
  }

  return Math.sqrt(sumSquares / data.length);
}

export function useMixerAudio() {
  const nodesRef = useRef<MixerNodes>({
    audioContext: null,
    gainNode: null,
    eqHighNode: null,
    eqMidNode: null,
    eqLowNode: null,
    panNode: null,
    faderNode: null,
    splitterNode: null,
    leftAnalyserNode: null,
    rightAnalyserNode: null,
    sourceNode: null,
    clipBuffer: null,
  });

  const meterRafRef = useRef<number | null>(null);

  const [isReady, setIsReady] = useState(false);
  const [status, setStatus] = useState('Audio not initialized.');
  const [meterLevel, setMeterLevel] = useState(0);
  const [speakerLevels, setSpeakerLevels] = useState<SpeakerLevels>({ left: 0, right: 0 });

  const stopMeter = useCallback(() => {
    if (meterRafRef.current !== null) {
      cancelAnimationFrame(meterRafRef.current);
      meterRafRef.current = null;
    }
    setMeterLevel(0);
    setSpeakerLevels({ left: 0, right: 0 });
  }, []);

  const startMeter = useCallback(() => {
    const leftAnalyser = nodesRef.current.leftAnalyserNode;
    const rightAnalyser = nodesRef.current.rightAnalyserNode;
    if (!leftAnalyser || !rightAnalyser) return;

    leftAnalyser.fftSize = 1024;
    rightAnalyser.fftSize = 1024;

    const tick = () => {
      const leftRms = readRms(leftAnalyser);
      const rightRms = readRms(rightAnalyser);

      const leftBoosted = Math.min(1, leftRms * 3.2);
      const rightBoosted = Math.min(1, rightRms * 3.2);

      setSpeakerLevels({ left: leftBoosted, right: rightBoosted });
      setMeterLevel(Math.max(leftBoosted, rightBoosted));

      meterRafRef.current = requestAnimationFrame(tick);
    };

    stopMeter();
    tick();
  }, [stopMeter]);

  const updateLevels = useCallback(
    (gain: number, fader: number, pan: number, eqHigh: number, eqMid: number, eqLow: number) => {
      const { gainNode, faderNode, panNode, eqHighNode, eqMidNode, eqLowNode } = nodesRef.current;
      if (!gainNode || !faderNode || !panNode || !eqHighNode || !eqMidNode || !eqLowNode) return;

      gainNode.gain.value = gain;
      eqHighNode.gain.value = eqHigh;
      eqMidNode.gain.value = eqMid;
      eqLowNode.gain.value = eqLow;
      panNode.pan.value = pan;
      faderNode.gain.value = fader;
    },
    [],
  );

  const stopClip = useCallback(() => {
    const { sourceNode } = nodesRef.current;
    if (sourceNode) {
      sourceNode.stop();
      sourceNode.disconnect();
      nodesRef.current.sourceNode = null;
    }

    stopMeter();
    setStatus('Stopped.');
  }, [stopMeter]);

  const initAudio = useCallback(async () => {
    if (nodesRef.current.audioContext) {
      await nodesRef.current.audioContext.resume();
      setStatus('Audio ready. Click Play Test Clip.');
      return;
    }

    const context = new window.AudioContext();
    const gainNode = context.createGain();

    const eqHighNode = context.createBiquadFilter();
    eqHighNode.type = 'highshelf';
    eqHighNode.frequency.value = 10000;

    const eqMidNode = context.createBiquadFilter();
    eqMidNode.type = 'peaking';
    eqMidNode.frequency.value = 2500;
    eqMidNode.Q.value = 1.0;

    const eqLowNode = context.createBiquadFilter();
    eqLowNode.type = 'lowshelf';
    eqLowNode.frequency.value = 100;

    const panNode = context.createStereoPanner();
    const faderNode = context.createGain();
    const splitterNode = context.createChannelSplitter(2);
    const leftAnalyserNode = context.createAnalyser();
    const rightAnalyserNode = context.createAnalyser();

    gainNode.connect(eqHighNode);
    eqHighNode.connect(eqMidNode);
    eqMidNode.connect(eqLowNode);
    eqLowNode.connect(panNode);
    panNode.connect(faderNode);

    faderNode.connect(context.destination);
    faderNode.connect(splitterNode);
    splitterNode.connect(leftAnalyserNode, 0);
    splitterNode.connect(rightAnalyserNode, 1);

    nodesRef.current.audioContext = context;
    nodesRef.current.gainNode = gainNode;
    nodesRef.current.eqHighNode = eqHighNode;
    nodesRef.current.eqMidNode = eqMidNode;
    nodesRef.current.eqLowNode = eqLowNode;
    nodesRef.current.panNode = panNode;
    nodesRef.current.faderNode = faderNode;
    nodesRef.current.splitterNode = splitterNode;
    nodesRef.current.leftAnalyserNode = leftAnalyserNode;
    nodesRef.current.rightAnalyserNode = rightAnalyserNode;
    nodesRef.current.clipBuffer = createTestClip(context);

    await context.resume();

    setIsReady(true);
    setStatus('Audio ready. Click Play Test Clip.');
  }, []);

  const playClip = useCallback(() => {
    const { audioContext, clipBuffer, gainNode } = nodesRef.current;
    if (!audioContext || !clipBuffer || !gainNode) return;

    stopClip();

    const source = audioContext.createBufferSource();
    source.buffer = clipBuffer;
    source.loop = true;
    source.connect(gainNode);
    source.start();

    nodesRef.current.sourceNode = source;
    startMeter();
    setStatus('Playing test clip through virtual channel 1.');
  }, [startMeter, stopClip]);

  useEffect(() => {
    const nodes = nodesRef.current;

    return () => {
      stopMeter();

      if (nodes.sourceNode) {
        nodes.sourceNode.stop();
        nodes.sourceNode.disconnect();
      }

      if (nodes.audioContext) {
        void nodes.audioContext.close();
      }
    };
  }, [stopMeter]);

  return {
    isReady,
    status,
    meterLevel,
    speakerLevels,
    initAudio,
    playClip,
    stopClip,
    updateLevels,
  };
}
