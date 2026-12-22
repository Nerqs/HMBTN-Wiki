// Monta o som fora da tela, para a página não travar.
import { render, toWav } from './song.js';
self.onmessage = ({ data: { n, data, seq } }) => {
  const pcm = render({ n, vab: data.subarray(0, seq), seq: data.subarray(seq) }, { progress: (sec) => self.postMessage({ sec }) });
  self.postMessage({ wav: toWav(pcm) });
};
