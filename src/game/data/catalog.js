/**
 * Fleet, interceptors, outfits, wave groups, and reference tech catalog.
 * v = target folders, y = target specs, b = wave groups,
 * x = interceptors, S = outfits, D = reference tech catalog, O = tech categories.
 */
var v = [
	{
		id: `shahed`,
		label: `Шахеди`,
		icon: `🔺`
	},
	{
		id: `drone`,
		label: `Дрони`,
		icon: `🛸`
	},
	{
		id: `rocket`,
		label: `Ракети`,
		icon: `🚀`
	},
	{
		id: `festive`,
		label: `Новорічні`,
		icon: `🎄`
	}
], y = {
	shahed: {
		name: `Shahed-136 / Герань-2`,
		cat: `drone`,
		folder: `shahed`,
		color: `#f97316`,
		speed: 195,
		min: 0,
		max: 260,
		range: 2e3,
		alt: 115,
		icon: `delta`,
		score: 120,
		size: 1.08,
		desc: `Базова дельта-крилата ігрова модель`
	},
	shahed_night: {
		name: `Герань-2 Нічний`,
		cat: `drone`,
		folder: `shahed`,
		color: `#64748b`,
		speed: 210,
		min: 0,
		max: 270,
		range: 2100,
		alt: 105,
		icon: `delta`,
		score: 150,
		size: 1.1,
		desc: `Темний графітовий корпус із вогнями`
	},
	shahed_heavy: {
		name: `Shahed-136 Важкий`,
		cat: `drone`,
		folder: `shahed`,
		color: `#ea580c`,
		speed: 170,
		min: 0,
		max: 230,
		range: 2200,
		alt: 125,
		icon: `delta`,
		score: 210,
		size: 1.38,
		desc: `Посилений широкий корпус — сильніший обвал секцій`
	},
	shahed_scout: {
		name: `Shahed-Розвідник`,
		cat: `drone`,
		folder: `shahed`,
		color: `#38bdf8`,
		speed: 160,
		min: 0,
		max: 220,
		range: 1800,
		alt: 145,
		icon: `delta`,
		score: 130,
		size: .96,
		desc: `Світлий оглядовий корпус із датчиком`
	},
	shahed_fast: {
		name: `Герань-5 (Спринт)`,
		cat: `drone`,
		folder: `shahed`,
		color: `#ef4444`,
		speed: 340,
		min: 0,
		max: 340,
		range: 1500,
		alt: 100,
		icon: `jet`,
		score: 190,
		size: 1.02,
		desc: `Прискорена стрімка версія зі слідом`
	},
	shahed_mini: {
		name: `Shahed-131 (Міні)`,
		cat: `drone`,
		folder: `shahed`,
		color: `#facc15`,
		speed: 145,
		min: 0,
		max: 210,
		range: 950,
		alt: 85,
		icon: `delta`,
		score: 110,
		size: .8,
		desc: `Компактна маневрена модель для низького польоту`
	},
	komar: {
		name: `Дрон-Дельта`,
		cat: `drone`,
		folder: `shahed`,
		color: `#f5c542`,
		speed: 180,
		min: 0,
		max: 260,
		range: 2e3,
		alt: 120,
		icon: `delta`,
		score: 100,
		size: 1,
		desc: `Базовий навчальний безпілотник із дельта-крилом`
	},
	jet: {
		name: `Реакт-Дельта Jet`,
		cat: `drone`,
		folder: `shahed`,
		color: `#f59a2f`,
		speed: 460,
		min: 0,
		max: 520,
		range: 1200,
		alt: 220,
		icon: `jet`,
		score: 220,
		size: 1.05,
		desc: `Швидкий реактивний дельта-дрон (аркада)`
	},
	bug: {
		name: `Міні-квад`,
		cat: `drone`,
		folder: `drone`,
		color: `#7ee07e`,
		speed: 110,
		min: 0,
		max: 160,
		range: 80,
		alt: 55,
		icon: `quad`,
		score: 90,
		size: .85,
		desc: `Малий маневрений квадрокоптер`
	},
	heavy: {
		name: `Важкий дрон-Х`,
		cat: `drone`,
		folder: `drone`,
		color: `#fb923c`,
		speed: 155,
		min: 0,
		max: 230,
		range: 1600,
		alt: 165,
		icon: `heavy`,
		score: 240,
		size: 1.45,
		desc: `Великий чотиримоторний дрон з маячками`
	},
	glider: {
		name: `Легкий планер`,
		cat: `abstract`,
		folder: `drone`,
		color: `#fde047`,
		speed: 195,
		min: 0,
		max: 280,
		range: 1400,
		alt: 135,
		icon: `glider`,
		score: 150,
		size: 1.1,
		desc: `Малий безшумний планер із широким крилом`
	},
	cargo: {
		name: `Аероплатформа`,
		cat: `abstract`,
		folder: `drone`,
		color: `#a78bfa`,
		speed: 140,
		min: 0,
		max: 210,
		range: 1800,
		alt: 260,
		icon: `cargo`,
		score: 320,
		size: 1.85,
		desc: `Великий декоративний літальний апарат`
	},
	orb: {
		name: `Орб-Сигнал`,
		cat: `abstract`,
		folder: `drone`,
		color: `#2dd4bf`,
		speed: 260,
		min: 0,
		max: 480,
		range: 1100,
		alt: 200,
		icon: `orb`,
		score: 230,
		size: 1.15,
		desc: `Абстрактна світна сфера спостереження`
	},
	unknown: {
		name: `Невідома ціль`,
		cat: `abstract`,
		folder: `drone`,
		color: `#c4ccda`,
		speed: 240,
		min: 0,
		max: 600,
		range: 700,
		alt: 185,
		icon: `unknown`,
		score: 200,
		size: 1,
		desc: `Маневруючий загадковий ромб`
	},
	arrow: {
		name: `Імпульс-С`,
		cat: `fast`,
		folder: `rocket`,
		color: `#e8ecf4`,
		speed: 780,
		min: 0,
		max: 950,
		range: 1500,
		alt: 170,
		icon: `rocket`,
		score: 360,
		size: 1,
		desc: `Швидкісний вигаданий повітряний об’єкт`
	},
	sprint: {
		name: `Стріла-Спринт`,
		cat: `fast`,
		folder: `rocket`,
		color: `#38bdf8`,
		speed: 640,
		min: 0,
		max: 820,
		range: 1300,
		alt: 145,
		icon: `sprint`,
		score: 310,
		size: .95,
		desc: `Обтічний швидкий апарат зі слідом`
	},
	parcel: {
		name: `Крилата ракета`,
		cat: `abstract`,
		folder: `rocket`,
		color: `#b48cf2`,
		speed: 520,
		min: 0,
		max: 680,
		range: 950,
		alt: 105,
		icon: `cruise`,
		score: 270,
		size: 1.05,
		desc: `Крилатий вигаданий аркадний снаряд`
	},
	comet: {
		name: `Метеор-V`,
		cat: `fast`,
		folder: `rocket`,
		color: `#f2689a`,
		speed: 1250,
		min: 0,
		max: 1650,
		range: 900,
		alt: 460,
		icon: `ballistic`,
		score: 650,
		size: 1.3,
		desc: `Високошвидкісна аркадна комета`
	},
	acorn: {
		name: `Планер-Сфера`,
		cat: `abstract`,
		folder: `rocket`,
		color: `#5fd3e8`,
		speed: 460,
		min: 0,
		max: 600,
		range: 420,
		alt: 320,
		icon: `bomb`,
		score: 260,
		size: 1,
		desc: `Навчальна висотна капсула-планер`
	},
	xmas_star: {
		name: `Різдвяна зірка`,
		cat: `festive`,
		folder: `festive`,
		color: `#facc15`,
		speed: 145,
		min: 0,
		max: 240,
		range: 1400,
		alt: 130,
		icon: `delta`,
		score: 150,
		size: 1.05,
		desc: `Декоративна сяюча різдвяна зірка`
	},
	xmas_ornament: {
		name: `Ялинкова куля`,
		cat: `festive`,
		folder: `festive`,
		color: `#ef4444`,
		speed: 120,
		min: 0,
		max: 210,
		range: 1200,
		alt: 115,
		icon: `bomb`,
		score: 130,
		size: 1,
		desc: `Скляна червоно-золота святкова куля`
	},
	xmas_snowflake: {
		name: `Кришталева сніжинка`,
		cat: `festive`,
		folder: `festive`,
		color: `#7dd3fc`,
		speed: 110,
		min: 0,
		max: 195,
		range: 1200,
		alt: 150,
		icon: `delta`,
		score: 140,
		size: 1.15,
		desc: `Шестипроменева летюча льодова сніжинка`
	},
	xmas_bell: {
		name: `Святковий дзвоник`,
		cat: `festive`,
		folder: `festive`,
		color: `#fbbf24`,
		speed: 130,
		min: 0,
		max: 220,
		range: 1300,
		alt: 125,
		icon: `bomb`,
		score: 145,
		size: 1.02,
		desc: `Золотий новорічний дзвоник зі стрічкою`
	},
	xmas_gift: {
		name: `Летючий подарунок`,
		cat: `festive`,
		folder: `festive`,
		color: `#22c55e`,
		speed: 125,
		min: 0,
		max: 215,
		range: 1150,
		alt: 110,
		icon: `bomb`,
		score: 135,
		size: 1.04,
		desc: `Зелена коробка-сюрприз із червоним бантом`
	},
	xmas_sleigh: {
		name: `Чарівні сани`,
		cat: `festive`,
		folder: `festive`,
		color: `#dc2626`,
		speed: 165,
		min: 0,
		max: 270,
		range: 1600,
		alt: 140,
		icon: `cruise`,
		score: 180,
		size: 1.2,
		desc: `Декоративні червоні сани із золотими полозами`
	},
	xmas_candy: {
		name: `Карамельна тростина`,
		cat: `festive`,
		folder: `festive`,
		color: `#fb7185`,
		speed: 155,
		min: 0,
		max: 250,
		range: 1250,
		alt: 118,
		icon: `cruise`,
		score: 140,
		size: 1.08,
		desc: `Червоно-білий святковий льодяник`
	},
	xmas_lantern: {
		name: `Небесний ліхтарик`,
		cat: `festive`,
		folder: `festive`,
		color: `#fb923c`,
		speed: 95,
		min: 0,
		max: 175,
		range: 1500,
		alt: 160,
		icon: `bomb`,
		score: 125,
		size: 1,
		desc: `Теплий паперовий зимовий ліхтар`
	},
	xmas_wreath: {
		name: `Святковий вінок`,
		cat: `festive`,
		folder: `festive`,
		color: `#16a34a`,
		speed: 118,
		min: 0,
		max: 205,
		range: 1200,
		alt: 128,
		icon: `bomb`,
		score: 135,
		size: 1.12,
		desc: `Хвойне кільце з ягодами та золотим бантом`
	},
	xmas_comet: {
		name: `Золота комета`,
		cat: `festive`,
		folder: `festive`,
		color: `#fde047`,
		speed: 225,
		min: 0,
		max: 340,
		range: 1800,
		alt: 190,
		icon: `ballistic`,
		score: 195,
		size: 1.1,
		desc: `Блискуча новорічна зірка зі шлейфом`
	},
	xmas_icicle: {
		name: `Льодова бурулька`,
		cat: `festive`,
		folder: `festive`,
		color: `#38bdf8`,
		speed: 185,
		min: 0,
		max: 290,
		range: 1400,
		alt: 138,
		icon: `jet`,
		score: 155,
		size: 1.06,
		desc: `Прозорий кришталевий зимовий кристал`
	},
	xmas_tree_fly: {
		name: `Міні-ялинка`,
		cat: `festive`,
		folder: `festive`,
		color: `#15803d`,
		speed: 105,
		min: 0,
		max: 190,
		range: 1100,
		alt: 122,
		icon: `delta`,
		score: 165,
		size: 1.14,
		desc: `Летюча декоративна ялинка з гірляндою`
	},
	xmas_ribbon: {
		name: `Сяюча стрічка`,
		cat: `festive`,
		folder: `festive`,
		color: `#f472b6`,
		speed: 170,
		min: 0,
		max: 270,
		range: 1350,
		alt: 135,
		icon: `cruise`,
		score: 150,
		size: 1.08,
		desc: `Хвиляста новорічна золотаво-рожева стрічка`
	},
	xmas_snowglobe: {
		name: `Снігова куля`,
		cat: `festive`,
		folder: `festive`,
		color: `#e0f2fe`,
		speed: 112,
		min: 0,
		max: 195,
		range: 1200,
		alt: 142,
		icon: `bomb`,
		score: 160,
		size: 1.1,
		desc: `Сувенірна куля з міні-ялинкою всередині`
	},
	xmas_aurora: {
		name: `Крижане сяйво`,
		cat: `festive`,
		folder: `festive`,
		color: `#2dd4bf`,
		speed: 195,
		min: 0,
		max: 310,
		range: 1650,
		alt: 175,
		icon: `jet`,
		score: 185,
		size: 1.18,
		desc: `Північно-сяючий декоративний кристал-планер`
	}
}, b = [
	{
		id: `all`,
		label: `Усі`
	},
	{
		id: `drone`,
		label: `Дрони`
	},
	{
		id: `fast`,
		label: `Швидкі`
	},
	{
		id: `abstract`,
		label: `Апарати`
	},
	{
		id: `festive`,
		label: `Новорічні`
	}
], x = {
	p1: {
		name: `P1-SUN`,
		speed: 180,
		min: 0,
		max: 310,
		turn: 1.5,
		battery: 17,
		fuse: 12,
		color: [
			.16,
			.18,
			.2
		],
		accent: [
			.3,
			.55,
			.72
		]
	},
	p1jet: {
		name: `P1-SUN JetKiller`,
		speed: 380,
		min: 0,
		max: 620,
		turn: 1.25,
		battery: 10,
		fuse: 15,
		color: [
			.13,
			.14,
			.17
		],
		accent: [
			.85,
			.35,
			.15
		]
	},
	sting: {
		name: `Sting`,
		speed: 220,
		min: 0,
		max: 380,
		turn: 2,
		battery: 13,
		fuse: 11,
		color: [
			.2,
			.22,
			.2
		],
		accent: [
			.92,
			.76,
			.16
		]
	},
	bullet: {
		name: `Bullet`,
		speed: 300,
		min: 0,
		max: 480,
		turn: 1.7,
		battery: 9,
		fuse: 10,
		color: [
			.55,
			.57,
			.6
		],
		accent: [
			.2,
			.48,
			.85
		]
	},
	osiris: {
		name: `OSIRIS UEB-1`,
		speed: 520,
		min: 0,
		max: 950,
		turn: 1.1,
		battery: 8,
		fuse: 20,
		color: [
			.82,
			.85,
			.89
		],
		accent: [
			.12,
			.62,
			.68
		]
	}
}, S = [
	{
		id: `scout`,
		name: `Дослідник`,
		jacket: [
			.18,
			.48,
			.66
		],
		pants: [
			.2,
			.24,
			.3
		],
		gear: [
			.88,
			.65,
			.2
		],
		pack: [
			.34,
			.38,
			.32
		]
	},
	{
		id: `rescue`,
		name: `Рятувальник`,
		jacket: [
			.86,
			.36,
			.14
		],
		pants: [
			.16,
			.2,
			.26
		],
		gear: [
			.95,
			.82,
			.2
		],
		pack: [
			.22,
			.25,
			.28
		]
	},
	{
		id: `ranger`,
		name: `Мандрівник`,
		jacket: [
			.26,
			.48,
			.3
		],
		pants: [
			.34,
			.28,
			.22
		],
		gear: [
			.72,
			.56,
			.32
		],
		pack: [
			.48,
			.35,
			.2
		]
	},
	{
		id: `night`,
		name: `Оператор`,
		jacket: [
			.18,
			.2,
			.26
		],
		pants: [
			.12,
			.14,
			.18
		],
		gear: [
			.22,
			.76,
			.95
		],
		pack: [
			.22,
			.26,
			.34
		]
	},
	{
		id: `civilian`,
		name: `Просто людина`,
		jacket: [
			.22,
			.46,
			.78
		],
		pants: [
			.18,
			.22,
			.28
		],
		gear: [
			.92,
			.92,
			.94
		],
		pack: [
			.28,
			.3,
			.34
		]
	},
	{
		id: `soldier`,
		name: `Воєнний (МВГ)`,
		jacket: [
			.27,
			.34,
			.2
		],
		pants: [
			.22,
			.27,
			.16
		],
		gear: [
			.46,
			.42,
			.26
		],
		pack: [
			.25,
			.28,
			.18
		]
	}
], C = `Довідковий запис: відома назва безпілотного літального апарата. Технічні параметри не вказано, інструкції застосування відсутні.`, w = `Довідковий запис: відома назва крилатої ракети. Технічні параметри не вказано, інструкції застосування відсутні.`, T = `Довідковий запис: відома назва балістичної ракети. Технічні параметри не вказано, інструкції застосування відсутні.`, E = `Довідковий запис: відома назва авіаційної техніки. Непідтверджені характеристики не додаються, інструкції застосування відсутні.`, D = [
	{
		id: `shahed136`,
		name: `Shahed-136`,
		cat: `uav`,
		type: `БПЛА`,
		speed: `Не вказано`,
		range: `Не вказано`,
		mass: `Не вказано`,
		note: C
	},
	{
		id: `shahed131`,
		name: `Shahed-131`,
		cat: `uav`,
		type: `БПЛА`,
		speed: `Не вказано`,
		range: `Не вказано`,
		mass: `Не вказано`,
		note: C
	},
	{
		id: `mohajer6`,
		name: `Mohajer-6`,
		cat: `uav`,
		type: `БПЛА`,
		speed: `Не вказано`,
		range: `Не вказано`,
		mass: `Не вказано`,
		note: C
	},
	{
		id: `bayraktar`,
		name: `Bayraktar TB2`,
		cat: `uav`,
		type: `БПЛА`,
		speed: `Не вказано`,
		range: `Не вказано`,
		mass: `Не вказано`,
		note: C
	},
	{
		id: `mq9`,
		name: `MQ-9 Reaper`,
		cat: `uav`,
		type: `БПЛА`,
		speed: `Не вказано`,
		range: `Не вказано`,
		mass: `Не вказано`,
		note: C
	},
	{
		id: `lancet`,
		name: `Lancet`,
		cat: `uav`,
		type: `БПЛА`,
		speed: `Не вказано`,
		range: `Не вказано`,
		mass: `Не вказано`,
		note: C
	},
	{
		id: `orlan10`,
		name: `Orlan-10`,
		cat: `uav`,
		type: `БПЛА`,
		speed: `Не вказано`,
		range: `Не вказано`,
		mass: `Не вказано`,
		note: C
	},
	{
		id: `geran2`,
		name: `Geran-2`,
		cat: `uav`,
		type: `БПЛА`,
		speed: `Не вказано`,
		range: `Не вказано`,
		mass: `Не вказано`,
		note: C
	},
	{
		id: `leleka100`,
		name: `Лелека-100`,
		cat: `uav`,
		type: `Розвідувальний БПЛА`,
		speed: `Не вказано`,
		range: `Не вказано`,
		mass: `Не вказано`,
		note: C
	},
	{
		id: `furia`,
		name: `А1-СМ Фурія`,
		cat: `uav`,
		type: `Розвідувальний БПЛА`,
		speed: `Не вказано`,
		range: `Не вказано`,
		mass: `Не вказано`,
		note: C
	},
	{
		id: `kalibr`,
		name: `Калібр`,
		cat: `cruise`,
		type: `Крилата ракета`,
		speed: `Не вказано`,
		range: `Не вказано`,
		mass: `Не вказано`,
		note: w
	},
	{
		id: `kh101`,
		name: `Х-101`,
		cat: `cruise`,
		type: `Крилата ракета`,
		speed: `Не вказано`,
		range: `Не вказано`,
		mass: `Не вказано`,
		note: w
	},
	{
		id: `kh555`,
		name: `Х-555`,
		cat: `cruise`,
		type: `Крилата ракета`,
		speed: `Не вказано`,
		range: `Не вказано`,
		mass: `Не вказано`,
		note: w
	},
	{
		id: `stormshadow`,
		name: `Storm Shadow`,
		cat: `cruise`,
		type: `Крилата ракета`,
		speed: `Не вказано`,
		range: `Не вказано`,
		mass: `Не вказано`,
		note: w
	},
	{
		id: `scalp`,
		name: `SCALP-EG`,
		cat: `cruise`,
		type: `Крилата ракета`,
		speed: `Не вказано`,
		range: `Не вказано`,
		mass: `Не вказано`,
		note: w
	},
	{
		id: `taurus`,
		name: `Taurus KEPD 350`,
		cat: `cruise`,
		type: `Крилата ракета`,
		speed: `Не вказано`,
		range: `Не вказано`,
		mass: `Не вказано`,
		note: w
	},
	{
		id: `iskander`,
		name: `Іскандер-М`,
		cat: `ballistic`,
		type: `Балістична ракета`,
		speed: `Не вказано`,
		range: `Не вказано`,
		mass: `Не вказано`,
		note: T
	},
	{
		id: `atacms`,
		name: `ATACMS`,
		cat: `ballistic`,
		type: `Балістична ракета`,
		speed: `Не вказано`,
		range: `Не вказано`,
		mass: `Не вказано`,
		note: T
	},
	{
		id: `tochkau`,
		name: `Точка-У`,
		cat: `ballistic`,
		type: `Балістична ракета`,
		speed: `Не вказано`,
		range: `Не вказано`,
		mass: `Не вказано`,
		note: T
	},
	{
		id: `f16`,
		name: `F-16 Fighting Falcon`,
		cat: `aviation`,
		type: `Багатоцільовий літак`,
		speed: `Не вказано`,
		range: `Не вказано`,
		mass: `Не вказано`,
		note: E
	},
	{
		id: `mirage2000`,
		name: `Mirage 2000`,
		cat: `aviation`,
		type: `Винищувач`,
		speed: `Не вказано`,
		range: `Не вказано`,
		mass: `Не вказано`,
		note: E
	},
	{
		id: `mig29`,
		name: `МіГ-29`,
		cat: `aviation`,
		type: `Винищувач`,
		speed: `Не вказано`,
		range: `Не вказано`,
		mass: `Не вказано`,
		note: E
	},
	{
		id: `su27`,
		name: `Су-27`,
		cat: `aviation`,
		type: `Винищувач`,
		speed: `Не вказано`,
		range: `Не вказано`,
		mass: `Не вказано`,
		note: E
	},
	{
		id: `su24`,
		name: `Су-24`,
		cat: `aviation`,
		type: `Фронтовий літак`,
		speed: `Не вказано`,
		range: `Не вказано`,
		mass: `Не вказано`,
		note: E
	},
	{
		id: `su25`,
		name: `Су-25`,
		cat: `aviation`,
		type: `Штурмовик`,
		speed: `Не вказано`,
		range: `Не вказано`,
		mass: `Не вказано`,
		note: E
	},
	{
		id: `su34`,
		name: `Су-34`,
		cat: `aviation`,
		type: `Літак-бомбардувальник`,
		speed: `Не вказано`,
		range: `Не вказано`,
		mass: `Не вказано`,
		note: E
	},
	{
		id: `su35`,
		name: `Су-35`,
		cat: `aviation`,
		type: `Винищувач`,
		speed: `Не вказано`,
		range: `Не вказано`,
		mass: `Не вказано`,
		note: E
	},
	{
		id: `tu95`,
		name: `Ту-95МС`,
		cat: `aviation`,
		type: `Стратегічний літак`,
		speed: `Не вказано`,
		range: `Не вказано`,
		mass: `Не вказано`,
		note: E
	},
	{
		id: `tu22m3`,
		name: `Ту-22М3`,
		cat: `aviation`,
		type: `Дальній літак`,
		speed: `Не вказано`,
		range: `Не вказано`,
		mass: `Не вказано`,
		note: E
	},
	{
		id: `e3`,
		name: `Boeing E-3 Sentry`,
		cat: `aviation`,
		type: `Літак ДРЛС`,
		speed: `Не вказано`,
		range: `Не вказано`,
		mass: `Не вказано`,
		note: E
	},
	{
		id: `an26`,
		name: `Ан-26`,
		cat: `aviation`,
		type: `Транспортний літак`,
		speed: `Не вказано`,
		range: `Не вказано`,
		mass: `Не вказано`,
		note: E
	},
	{
		id: `mi8`,
		name: `Мі-8`,
		cat: `aviation`,
		type: `Гелікоптер`,
		speed: `Не вказано`,
		range: `Не вказано`,
		mass: `Не вказано`,
		note: E
	},
	{
		id: `mi24`,
		name: `Мі-24`,
		cat: `aviation`,
		type: `Гелікоптер`,
		speed: `Не вказано`,
		range: `Не вказано`,
		mass: `Не вказано`,
		note: E
	},
	{
		id: `uh60`,
		name: `UH-60 Black Hawk`,
		cat: `aviation`,
		type: `Гелікоптер`,
		speed: `Не вказано`,
		range: `Не вказано`,
		mass: `Не вказано`,
		note: E
	}
], O = [
	{
		id: `all`,
		label: `Усі`
	},
	{
		id: `uav`,
		label: `БПЛА`
	},
	{
		id: `cruise`,
		label: `Крилаті`
	},
	{
		id: `ballistic`,
		label: `Балістичні`
	},
	{
		id: `aviation`,
		label: `Авіація`
	}
];
export { v, y, b, x, S, D, O };
