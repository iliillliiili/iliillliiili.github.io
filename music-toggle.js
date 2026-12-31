(function () {
	const MUTE_KEY = 'kerstavond_music_muted';

	function isKerstavondPage() {
		const path = window.location.pathname.toLowerCase();
		const file = path.split('/').pop() || '';
		if (['index.html', 'composition.html', 'cadenza.html', ''].includes(file)) {
			return false;
		}
		return (
			file.startsWith('kerstavond') ||
			/^[a-z]+[_-]\d+\.html$/.test(file) ||
			document.body?.dataset.section === 'kerstavond'
		);
	}

	if (!isKerstavondPage()) return;

	function getAudio() {
		const audios = Array.from(document.querySelectorAll('audio'));
		if (audios.length === 0) return null;
		const active = audios.find((el) => el.getAttribute('src')) || audios[audios.length - 1];
		audios.forEach((el) => {
			if (el !== active) {
				el.pause();
				el.remove();
			}
		});
		return active.getAttribute('src') ? active : null;
	}

	function getTargetImage() {
		return document.querySelector('.clickable-image') || document.querySelector('img');
	}

	function positionButton(btn) {
		const img = getTargetImage();
		if (!img) {
			btn.style.top = '14px';
			btn.style.right = '14px';
			btn.style.left = 'auto';
			return;
		}
		const rect = img.getBoundingClientRect();
		const top = Math.max(8, rect.top + 8);
		const maxLeft = window.innerWidth - btn.offsetWidth - 8;
		const left = Math.min(maxLeft, Math.max(8, rect.right + 10));
		btn.style.top = `${top}px`;
		btn.style.left = `${left}px`;
		btn.style.right = 'auto';
	}

	function ensureButton() {
		if (!document.body) return null;
		let btn = document.getElementById('music-toggle-btn');
		if (btn) return btn;

		btn = document.createElement('button');
		btn.id = 'music-toggle-btn';
		btn.type = 'button';
		btn.textContent = 'muziek aan/uit';
		Object.assign(btn.style, {
			position: 'fixed',
			top: '14px',
			right: '14px',
			zIndex: '9999',
			padding: '6px 10px',
			fontSize: '12px',
			fontFamily: 'sans-serif',
			borderRadius: '6px',
			border: '1px solid rgba(255,255,255,0.35)',
			background: 'rgba(0,0,0,0.65)',
			color: '#fff',
			cursor: 'pointer'
		});

		btn.addEventListener('click', () => {
			const audio = getAudio();
			if (!audio) return;

			const muted = sessionStorage.getItem(MUTE_KEY) === '1';
			if (muted) {
				sessionStorage.setItem(MUTE_KEY, '0');
				audio.muted = false;
				audio.play().catch(() => {});
				btn.setAttribute('aria-pressed', 'false');
			} else {
				sessionStorage.setItem(MUTE_KEY, '1');
				audio.pause();
				btn.setAttribute('aria-pressed', 'true');
			}
		});

		document.body.appendChild(btn);
		positionButton(btn);
		return btn;
	}

	function syncState() {
		const btn = ensureButton();
		if (!btn) return;
		const audio = getAudio();
		const muted = sessionStorage.getItem(MUTE_KEY) === '1';

		btn.setAttribute('aria-pressed', muted ? 'true' : 'false');
		positionButton(btn);
		if (!audio) return;

		audio.loop = true;
		if (muted) {
			audio.pause();
		} else {
			audio.muted = false;
			audio.play().catch(() => {});
		}
	}

	document.addEventListener('DOMContentLoaded', syncState);
	window.addEventListener('resize', () => {
		const btn = document.getElementById('music-toggle-btn');
		if (btn) positionButton(btn);
	});
	window.addEventListener('scroll', () => {
		const btn = document.getElementById('music-toggle-btn');
		if (btn) positionButton(btn);
	}, { passive: true });
	window.addEventListener('load', () => {
		const btn = document.getElementById('music-toggle-btn');
		if (btn) positionButton(btn);
	});

	const observer = new MutationObserver(() => {
		const audio = getAudio();
		const btn = document.getElementById('music-toggle-btn');
		if (!btn || (audio && audio.dataset.musicSynced !== '1')) {
			if (audio) audio.dataset.musicSynced = '1';
			syncState();
		} else {
			positionButton(btn);
		}
	});
	observer.observe(document.documentElement, { childList: true, subtree: true });
	syncState();
})();
