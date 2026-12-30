

	// document variables init
//	const portfolioElmnts = document.getElementsByClassName("portfolioElement");

	const canvas = document.getElementById("voronoiBackgroundCanvas");
	const ctx = canvas.getContext("2d", { willReadFrequently: true });
	let canvasWidth;
	let canvasHeight;
	let imageData;
	let data;

	function resizeCanvas(){
		canvas.height = canvas.width * (window.innerHeight  / window.innerWidth );
		canvasWidth = canvas.width;
		canvasHeight = canvas.height;
		imageData = ctx.createImageData(canvasWidth, canvasHeight);
		data = imageData.data;
		ctx.imageSmoothingEnabled = false;
	}
	window.addEventListener('resize', resizeCanvas);
	resizeCanvas();


	// internal variables init
	const thisRandomSeed = Math.round(Math.random() * 1000);
	var testVal = 0;
	var lastFrameTime = 0;
	var frameDelta;
	var canvasMouseX = 0;
	var canvasMouseY = 0;

	// Adjustable variables init
	const voronoiMoveSpeed = 0.02;
	const VoronoiPXOverflow = 50;
	const voronoiShadeBase = -10;
	const voronoiPulseSpeed = 1;
	const voronoiPulseStrength = .1;
	const voronoiShadeFalloffRate = 3.5;
	const voronoiShadeFalloffCurve = 1.8;
	const canvasCenterBlockWidth = 0;//good width 70
	const canvasPixelShadeStepDistance = 3;
	const canvasPixelShadeRandomOffsetRange = 5;

	// update loop
	const wait = (ms) => new Promise(resolve => setTimeout(resolve, ms));
	async function run() {
		while (true) {
			frameDelta = performance.now() - lastFrameTime;
			testVal += 10;
			testVal = testVal % 255;
			// for (var i = 0; i < portfolioElmnts.length; i++) {
			// 	//portfolioElmnts[i].style.setProperty('background-color', `rgb(${Math.random() * 50},${Math.random() * 50},${Math.random() * 50})`);
			// }
			moveVoronoi(voronoiMoveSpeed);
			updateVoronoi();
			lastFrameTime = performance.now();
			await wait(10);
		}
	}







	// generate random points
	const points = [];
	const numPoints = 30;
	for (let i = 0; i < numPoints; i++) {
		const newPoint = [Math.random() * (canvasWidth + 2 * VoronoiPXOverflow) - VoronoiPXOverflow, Math.random() * (canvasHeight + 2 * VoronoiPXOverflow) - VoronoiPXOverflow];
		points.push(newPoint);
	}

	document.addEventListener('mousemove', (event) => {// get mouse positoin so it can interact
		const rect = canvas.getBoundingClientRect();

		canvasMouseX = Math.floor(((event.clientX - rect.left) / rect.width) * canvasWidth);
		canvasMouseY = Math.floor(((event.clientY - rect.top) / rect.height) * canvasHeight);
		// console.log("mouseXY: " + canvasMouseX + ", " + canvasMouseY)
	});

	function updateVoronoi() {



		// go through ever pixel in the canvas
		const getRand = mulberry32(thisRandomSeed);

		for (let y = 0; y < canvasHeight; y++) {
			for (let x = 0; x < canvasWidth; x++) {

				//calculate distance to nearest point
				var minDist = canvasWidth + canvasHeight;
				for (let i = 0; i < points.length; i++) {
					const distVector = [x - points[i][0], y - points[i][1]];
					const dist = Math.sqrt(
						distVector[0] * distVector[0] +
						distVector[1] * distVector[1]
					);

					if (minDist > dist) { minDist = dist; }
				}

				// see if mouse is closer
				const distVector = [x - canvasMouseX, y - canvasMouseY];
				const dist = Math.sqrt(
					distVector[0] * distVector[0] +
					distVector[1] * distVector[1]
				);

				if (minDist > dist) { minDist = dist; }

				// output that as a pixel shade
				const shade = Math.pow(minDist / (voronoiShadeFalloffRate + voronoiPulseStrength * Math.sin(voronoiPulseSpeed * performance.now() / 1000)), voronoiShadeFalloffCurve) + voronoiShadeBase
				var shadeOffset = 0;

				shadeOffset = (getRand() - 0.5) * canvasPixelShadeRandomOffsetRange;

				var r = shade + shadeOffset;
				var g = shade + shadeOffset;
				var b = shade + shadeOffset;
				var a = 255;

				//if(minDist <1){r=255;}
				if (x > (0.5 * canvasWidth - 0.5 * canvasCenterBlockWidth) && x < (0.5 * canvasWidth + 0.5 * canvasCenterBlockWidth)) { r += 200; g += 200; b += 200; }

				// if (x > (0.5 * canvasWidth - 0.5 * canvasCenterBlockWidth) && x < (0.5 * canvasWidth + 0.5 * canvasCenterBlockWidth)) { r = 220; g = 220; b = 220; }

				r = Math.round(r / canvasPixelShadeStepDistance) * canvasPixelShadeStepDistance + shadeOffset;
				g = Math.round(g / canvasPixelShadeStepDistance) * canvasPixelShadeStepDistance + shadeOffset;
				b = Math.round(b / canvasPixelShadeStepDistance) * canvasPixelShadeStepDistance + shadeOffset;

				const index = (y * canvasWidth + x) * 4;
				data[index] = r;
				data[index + 1] = g;
				data[index + 2] = b;
				data[index + 3] = a;
			}
		}


		ctx.putImageData(imageData, 0, 0);
	}

	function moveVoronoi(speed) {
		const getRand = mulberry32(thisRandomSeed);
		for (let i = 0; i < points.length; i++) {
			points[i][0] = ((((getRand() * 2 - 1) * frameDelta * speed + points[i][0]) + (canvasWidth + 3 * VoronoiPXOverflow)) % (canvasWidth + 2 * VoronoiPXOverflow)) - VoronoiPXOverflow;
			points[i][1] = ((((getRand() * 2 - 1) * frameDelta * speed + points[i][1]) + (canvasHeight + 3 * VoronoiPXOverflow)) % (canvasHeight + 2 * VoronoiPXOverflow)) - VoronoiPXOverflow;
		}
	}


	function mulberry32(a) {
		return function () {
			let t = a += 0x6D2B79F5;
			t = Math.imul(t ^ t >>> 15, t | 1);
			t ^= t + Math.imul(t ^ t >>> 7, t | 61);
			return ((t ^ t >>> 14) >>> 0) / 4294967296;
		}
	}

	run();
