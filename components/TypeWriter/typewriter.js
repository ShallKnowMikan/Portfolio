class Typewriter {
	constructor(element) {
		this.element = element;
		this.speed = 100; // Velocità di scrittura
		this.messages = ["Hello!", "Welcome to my portfolio!"];
		this.additions = [
			{
				textIndex: 13,
				msgIndex: 1,
				value: " amazing", // con spazio per leggibilità
			},
		];
		this.textIndex = 0;
		this.msgIndex = 0;
		this.interval = null;
	}

	start() {
		this.interval = setInterval(() => this.run(1), this.speed);
	}

	run(increment) {
		let wholeMsg = this.messages[this.msgIndex];

		// 🔹 Controllo se ci sono additions per il messaggio corrente
		this.additions.forEach((add) => {
			if (add.msgIndex === this.msgIndex) {
				wholeMsg =
					wholeMsg.slice(0, add.textIndex) +
					add.value +
					wholeMsg.slice(add.textIndex);
			}
		});

		// 🔹 Cancellazione testo
		if (increment < 0) {
			if (this.textIndex > 0) {
				this.textIndex--;
				this.element.innerHTML =
					wholeMsg.substring(0, this.textIndex) +
					'<span class="cursor"></span>';
			} else {
				clearInterval(this.interval);
				this.msgIndex = (this.msgIndex + 1) % this.messages.length;
				setTimeout(() => {
					this.interval = setInterval(() => this.run(1), this.speed);
				}, 1000);
			}
			return;
		}

		// 🔹 Scrittura testo
		if (this.textIndex < wholeMsg.length) {
			this.textIndex++;
			this.element.innerHTML =
				wholeMsg.substring(0, this.textIndex) + '<span class="cursor"></span>';
		} else {
			// Messaggio finito: attendo e poi inizio cancellazione
			clearInterval(this.interval);
			setTimeout(() => {
				this.interval = setInterval(() => this.run(-1), this.speed);
			}, 1000);
		}
	}
}

// ESEMPIO USO
const el = document.querySelector("#typewriter");
const tw = new Typewriter(el);
tw.start();
