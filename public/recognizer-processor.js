// Vosk can lower a sample rate but not raise one: below its model's 16 kHz it hears
// nothing at all. A Bluetooth hands-free microphone (a car kit, a headset in a call)
// can bring the audio down to 8 kHz, so below 16 kHz the audio is raised to 16 kHz
// here (linear interpolation), and App.vue creates the recognizer at 16 kHz then.
// The iOS app does the same (VoskApiTest's Vosk.swift).
const LOWEST_RATE = 16000

class RecognizerAudioProcessor extends AudioWorkletProcessor {
    constructor(options) {
        super(options);
        
        this.port.onmessage = this._processMessage.bind(this);
        this._position = 0;      // where the next output sample falls, in input samples after _last
        this._last = 0;          // the last input sample of the block before
    }

    // data at sampleRate (below LOWEST_RATE) -> samples at LOWEST_RATE, continuing
    // smoothly from the block before
    _raiseRate(data) {
        const step = sampleRate / LOWEST_RATE;     // input samples per output sample, under 1
        const out = [];
        let position = this._position;
        // position 0 is this._last (the block before's last sample), 1 is data[0], ...
        while (position < data.length) {
            const i = Math.floor(position);
            const before = (i == 0) ? this._last : data[i - 1];
            const after = data[i];
            out.push(before + (after - before) * (position - i));
            position += step;
        }
        this._position = position - data.length;     // data[length - 1] becomes position 0
        this._last = data[data.length - 1];
        return Float32Array.from(out);
    }
    
    _processMessage(event) {
        // console.debug(`Received event ${JSON.stringify(event.data, null, 2)}`);
        if (event.data.action === "init") {
            this._recognizerId = event.data.recognizerId;
            this._recognizerPort = event.ports[0];
        }
    }
    
    process(inputs, outputs, parameters) {
        let data = inputs[0][0];
        if (this._recognizerPort && data) {
            const raise = sampleRate < LOWEST_RATE;
            if (raise)
                data = this._raiseRate(data);
            // AudioBuffer samples are represented as floating point numbers between -1.0 and 1.0 whilst
            // Kaldi expects them to be between -32768 and 32767 (the range of a signed int16)
            const audioArray = data.map((value) => value * 0x8000);
        
            this._recognizerPort.postMessage(
                {
                    action: "audioChunk",
                    data: audioArray,
                    recognizerId: this._recognizerId,
                    sampleRate : raise ? LOWEST_RATE : sampleRate, // sampleRate: part of AudioWorkletGlobalScope
                },
                {
                    transfer: [audioArray.buffer],
                }
            );
        }
        return true;
    }
}

registerProcessor('recognizer-processor', RecognizerAudioProcessor)