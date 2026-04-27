const Sound = {
    enabled: true,
    volume: 0.7,
    audioContext: null,
    sounds: {},
    
    init() {
        try {
            this.audioContext = new (window.AudioContext || window.webkitAudioContext)();
            this.generateSounds();
        } catch (e) {
            console.warn('AudioContext not supported:', e);
        }
    },
    
    generateSounds() {
        this.sounds = {
            move: this.createMoveSound(),
            capture: this.createCaptureSound(),
            check: this.createCheckSound(),
            checkmate: this.createCheckmateSound(),
            click: this.createClickSound()
        };
    },
    
    createMoveSound() {
        return () => {
            if (!this.audioContext) return;
            
            const ctx = this.audioContext;
            const osc = ctx.createOscillator();
            const gain = ctx.createGain();
            
            osc.connect(gain);
            gain.connect(ctx.destination);
            
            osc.frequency.setValueAtTime(800, ctx.currentTime);
            osc.frequency.exponentialRampToValueAtTime(400, ctx.currentTime + 0.1);
            
            gain.gain.setValueAtTime(this.volume * 0.3, ctx.currentTime);
            gain.gain.exponentialRampToValueAtTime(0.01, ctx.currentTime + 0.1);
            
            osc.start(ctx.currentTime);
            osc.stop(ctx.currentTime + 0.1);
        };
    },
    
    createCaptureSound() {
        return () => {
            if (!this.audioContext) return;
            
            const ctx = this.audioContext;
            const osc1 = ctx.createOscillator();
            const osc2 = ctx.createOscillator();
            const gain = ctx.createGain();
            
            osc1.connect(gain);
            osc2.connect(gain);
            gain.connect(ctx.destination);
            
            osc1.type = 'square';
            osc2.type = 'square';
            
            osc1.frequency.setValueAtTime(200, ctx.currentTime);
            osc2.frequency.setValueAtTime(300, ctx.currentTime);
            
            gain.gain.setValueAtTime(this.volume * 0.4, ctx.currentTime);
            gain.gain.exponentialRampToValueAtTime(0.01, ctx.currentTime + 0.2);
            
            osc1.start(ctx.currentTime);
            osc2.start(ctx.currentTime);
            osc1.stop(ctx.currentTime + 0.2);
            osc2.stop(ctx.currentTime + 0.2);
        };
    },
    
    createCheckSound() {
        return () => {
            if (!this.audioContext) return;
            
            const ctx = this.audioContext;
            const osc = ctx.createOscillator();
            const gain = ctx.createGain();
            
            osc.connect(gain);
            gain.connect(ctx.destination);
            
            osc.type = 'sawtooth';
            
            const now = ctx.currentTime;
            osc.frequency.setValueAtTime(440, now);
            osc.frequency.setValueAtTime(550, now + 0.1);
            osc.frequency.setValueAtTime(440, now + 0.2);
            osc.frequency.setValueAtTime(550, now + 0.3);
            
            gain.gain.setValueAtTime(this.volume * 0.3, now);
            gain.gain.setValueAtTime(this.volume * 0.3, now + 0.3);
            gain.gain.exponentialRampToValueAtTime(0.01, now + 0.5);
            
            osc.start(now);
            osc.stop(now + 0.5);
        };
    },
    
    createCheckmateSound() {
        return () => {
            if (!this.audioContext) return;
            
            const ctx = this.audioContext;
            const frequencies = [523.25, 659.25, 783.99, 1046.50];
            
            frequencies.forEach((freq, i) => {
                const osc = ctx.createOscillator();
                const gain = ctx.createGain();
                
                osc.connect(gain);
                gain.connect(ctx.destination);
                
                osc.type = 'sine';
                osc.frequency.setValueAtTime(freq, ctx.currentTime + i * 0.15);
                
                gain.gain.setValueAtTime(this.volume * 0.3, ctx.currentTime + i * 0.15);
                gain.gain.exponentialRampToValueAtTime(0.01, ctx.currentTime + i * 0.15 + 0.4);
                
                osc.start(ctx.currentTime + i * 0.15);
                osc.stop(ctx.currentTime + i * 0.15 + 0.4);
            });
        };
    },
    
    createClickSound() {
        return () => {
            if (!this.audioContext) return;
            
            const ctx = this.audioContext;
            const osc = ctx.createOscillator();
            const gain = ctx.createGain();
            
            osc.connect(gain);
            gain.connect(ctx.destination);
            
            osc.frequency.setValueAtTime(600, ctx.currentTime);
            osc.frequency.exponentialRampToValueAtTime(300, ctx.currentTime + 0.05);
            
            gain.gain.setValueAtTime(this.volume * 0.2, ctx.currentTime);
            gain.gain.exponentialRampToValueAtTime(0.01, ctx.currentTime + 0.05);
            
            osc.start(ctx.currentTime);
            osc.stop(ctx.currentTime + 0.05);
        };
    },
    
    play(type) {
        if (!this.enabled) return;
        if (this.audioContext && this.audioContext.state === 'suspended') {
            this.audioContext.resume();
        }
        if (this.sounds[type]) {
            this.sounds[type]();
        }
    },
    
    playMove() {
        this.play('move');
    },
    
    playCapture() {
        this.play('capture');
    },
    
    playCheck() {
        this.play('check');
    },
    
    playCheckmate() {
        this.play('checkmate');
    },
    
    playClick() {
        this.play('click');
    },
    
    setEnabled(enabled) {
        this.enabled = enabled;
    },
    
    setVolume(volume) {
        this.volume = volume / 100;
    }
};
