import { useEffect } from "react";
import { mountGame } from "./game/engine.js";

export default function App() {
  useEffect(() => {
    return mountGame();
  }, []);

  return (
    <div id="app">
          <div id="menu" className="screen on">
            <div id="mapwrap">
              <canvas id="map" />
              <div id="score" />
              <div className="zoom">
                <button id="zin" aria-label="Наблизити">+</button>
                <button id="zout" aria-label="Віддалити">−</button>
                <button id="zrotL" aria-label="Повернути ліворуч">↺</button>
                <button id="zrotR" aria-label="Повернути праворуч">↻</button>
                <button id="zfit" aria-label="Скинути масштаб">⌂</button>
              </div>
            </div>
            <aside className="menu-panel">
              <header className="menu-hdr">
                <div className="menu-title">
                  <h1>Симулятор тривог</h1>
                  <span className="menu-sub">3D-світ · МВГ · Руйнування</span>
                </div>
                <button id="bOrient" className="orient-btn" aria-label="Повернути екран горизонтально">↻ Альбом</button>
              </header>
              <div id="hint" />
              <div className="quick-row">
                <button id="bEnter3D">3D-світ</button>
                <button id="bTurret">МВГ Турель</button>
                <button id="bWave">Хвиля</button>
                <button id="bLaunch" className="primary">Пуск</button>
                <button id="bIcpt">Перехоплювач</button>
              </div>
              <nav className="tabbar" aria-label="Головне меню">
                <button data-tab="world">
                  <span className="ico">🌍</span>
                  <span>Світ</span>
                </button>
                <button data-tab="targets">
                  <span className="ico">🎯</span>
                  <span>Цілі</span>
                </button>
                <button data-tab="character">
                  <span className="ico">🚶</span>
                  <span>Персонаж</span>
                </button>
                <button data-tab="weather">
                  <span className="ico">🌤</span>
                  <span>Погода</span>
                </button>
                <button data-tab="settings">
                  <span className="ico">⚙️</span>
                  <span>Налашт.</span>
                </button>
              </nav>
            </aside>
          </div>
          <div id="game" className="screen">
            <canvas id="gl" />
            <div id="camTouchZone" aria-label="Зона огляду камери" style={{"display":"none"}}>
              <span className="cam-zone-hint">ОГЛЯД</span>
            </div>
            <div id="flash" />
            <div id="thermalOverlay" aria-hidden="true" />
            <div id="labels" />
            <canvas id="mini" width={248} height={172} />
            <div id="hudStack">
              <div className="hud-top-row">
                <button id="exit" aria-label="На карту">← Карта</button>
                <button id="hudEditBtn" aria-label="Налаштувати кнопки">🎛</button>
                <button id="questBtn" aria-label="Завдання">Завдання</button>
                <button id="mpBtn" aria-label="Онлайн гра з друзями">🌐 Онлайн</button>
                <div className="hud-pills">
                  <div id="objCount" />
                  <div id="fps" />
                </div>
              </div>
              <div id="hud" />
              <button id="aiTurretBtn" aria-label="Увімкнути або вимкнути авто-ППО МВГ" style={{"display":"none"}}>⚔ МВГ: ВКЛ</button>
            </div>
            <div id="topRightBar">
              <button id="evasionBtn" aria-label="Режим під обстрілом ППО" style={{"display":"none"}}>⚔ ППО</button>
              <button id="flareBtn" aria-label="Випустити теплові пастки" style={{"display":"none"}}>✦ Пастка</button>
              <button id="charCamBtn" aria-label="Змінити камеру персонажа" style={{"display":"none"}}>🎥 3-тє</button>
              <button id="charAutoBtn" aria-label="Автонаводження на цілі" style={{"display":"none"}}>⌖ Авто</button>
              <button id="scanTargetsBtn" aria-label="Підсвітити цілі" style={{"display":"none"}}>📡 Цілі</button>
              <button id="pistolBtn" aria-label="Зброя персонажа" style={{"display":"none"}}>🔫 Автомат</button>
              <button id="weaponSwitchBtn" aria-label="Змінити зброю" style={{"display":"none"}}>⇄ Базука</button>
              <button id="quickIcptBtn" aria-label="Запустити перехоплювач" style={{"display":"none"}}>🎯 Перехопл.</button>
              <button id="carSpawnBtn" aria-label="Заспавнити авто" style={{"display":"none"}}>🚘 Авто</button>
            </div>
            <div id="carSteer" style={{"display":"none"}}>
              <button id="carLeft" aria-label="Поворот ліворуч">◀</button>
              <button id="carRight" aria-label="Поворот праворуч">▶</button>
            </div>
            <div id="carPedals" style={{"display":"none"}}>
              <button id="carBrake" aria-label="Гальмо">ГАЛЬМО</button>
              <button id="carGas" aria-label="Газ">ГАЗ</button>
            </div>
            <div id="hudEditBar" style={{"display":"none"}}>
              <span>Перетягуй кнопки</span>
              <button id="hudScaleDn">−</button>
              <button id="hudScaleUp">+</button>
              <button id="hudReset">Скинути</button>
              <button id="hudDone">✓ Зберегти</button>
            </div>
            <div id="banner" />
            <div id="droneBar" />
            <div id="intBar" />
            <button id="doorBtn" aria-label="Відкрити або закрити двері" style={{"display":"none"}}>🚪 Двері</button>
            <button id="enterDoor" aria-label="Увійти або вийти з будівлі">🚪 Увійти</button>
            <div className="side">
              <button id="modeSwitch" aria-label="Змінити режим">🚶</button>
              <button id="cam" aria-label="Режим камери">🎥 3-тє</button>
              <button id="camCenterBtn" aria-label="Центрувати камеру" style={{"display":"none"}}>⌖</button>
              <button id="camSensBtn" aria-label="Чутливість камери" style={{"display":"none"}}>🎚</button>
              <button id="overviewCam" aria-label="Загальна камера">🌐</button>
              <button id="nextT" aria-label="Наступна ціль">🎯</button>
              <button id="cin" aria-label="Наблизити">+</button>
              <button id="cout" aria-label="Віддалити">−</button>
              <button id="crotL" aria-label="Повернути камеру ліворуч">↺</button>
              <button id="crotR" aria-label="Повернути камеру праворуч">↻</button>
              <button id="photoBtn" aria-label="TikTok / Фоторежим">🎬</button>
            </div>
            <div id="camSensPop" style={{"display":"none"}}>
              <div className="sens-hdr">
                <span>Чутливість камери</span>
                <b id="camSensVal">100%</b>
              </div>
              <input id="camSensRange" type="range" min={40} max={220} step={5} defaultValue={100} aria-label="Чутливість камери" />
            </div>
            <div id="elevBox">
              <button id="elevUp" aria-label="Вгору">▲</button>
              <button id="elevDn" aria-label="Вниз">▼</button>
            </div>
            <div id="stick">
              <div id="knob" />
            </div>
            <div id="turretReticle" aria-hidden="true" style={{"display":"none"}} />
            <div id="charReticle" aria-hidden="true" style={{"display":"none"}} />
            <div id="fpvReticle" aria-hidden="true" style={{"display":"none"}} />
            <button id="nextTurret" aria-label="Пересісти на інший пікап МВГ" style={{"display":"none"}}>🚙 Інша МВГ</button>
            <button id="fireBtn" aria-label="Вогонь" style={{"display":"none"}}>
              <svg className="bullet-ico" viewBox="0 0 64 64" width="44" height="44" aria-hidden="true">
                <g transform="rotate(35 32 32)" fill="#09090b">
                  <path d="M32 6C26 14 23 22 23 30h18c0-8-3-16-9-24z" />
                  <path d="M22 32h20l1 5H21z" />
                  <rect x="20" y="38.5" width="24" height="14" rx="1.5" />
                  <rect x="22" y="53.5" width="20" height="2" rx="1" />
                  <rect x="19" y="56" width="26" height="3.5" rx="1.5" />
                </g>
              </svg>
            </button>
            <div className="action-col">
              <button id="spawnThreatBtn" aria-label="Запустити шахед у небо" style={{"display":"none"}}>+ Ціль</button>
              <button id="searchlightBtn" aria-label="Прожектор" style={{"display":"none"}}>🔦 Промінь</button>
              <button id="thermalBtn" aria-label="Тепловізор" style={{"display":"none"}}>👁 Тепло</button>
              <button id="auto">Авто ⌖</button>
              <button id="boom">Підрив</button>
              <button id="boost">Форсаж</button>
              <button id="charShootBtn" aria-label="Постріл" style={{"display":"none"}}>● Вогонь</button>
              <button id="carUseBtn" aria-label="Сісти або вийти з авто" style={{"display":"none"}}>🚗 Сісти</button>
              <button id="npcTalkBtn" aria-label="Поговорити" style={{"display":"none"}}>💬 Поговорити</button>
              <button id="carBoomBtn" aria-label="Підірвати авто" style={{"display":"none"}}>💥 Підрив</button>
              <button id="demoBlast">Ефект</button>
              <button id="droneDive">⬇ Піке</button>
              <button id="droneReset">↻ Старт</button>
              <button id="restoreBtn">Відновити</button>
            </div>
            <div id="spd" role="slider" aria-label="Регулятор тяги" aria-orientation="vertical" aria-valuemin={0} aria-valuemax={100} aria-valuenow={0}>
              <div className="spd-top">
                <span className="spd-lbl">ТЯГА</span>
                <span id="spdPct">0%</span>
              </div>
              <div className="spd-body">
                <div className="spd-scale" aria-hidden="true">
                  <span>100</span>
                  <span>75</span>
                  <span>50</span>
                  <span>25</span>
                  <span>0</span>
                </div>
                <div id="spdTrack" className="spd-vtrack">
                  <div className="spd-ticks-v" aria-hidden="true" />
                  <div id="spdFill" className="spd-fill" />
                  <div id="spdThumb" className="spd-thumb" />
                </div>
              </div>
              <span id="spdT">0 км/г</span>
              <input type="range" id="spdR" min={0} max={100} step={5} tabIndex={-1} aria-hidden="true" />
            </div>
            <div id="photoBar">
              <div className="tt-presets">
                <button data-ppreset="0" className="tt-btn sel">Огляд</button>
                <button data-ppreset="1" className="tt-btn">Фронт</button>
                <button data-ppreset="2" className="tt-btn">Низький</button>
                <button data-ppreset="3" className="tt-btn">Дрон</button>
                <button data-ppreset="4" className="tt-btn">Орбіта</button>
                <button id="photoFreeBtn" className="tt-btn">Вільна</button>
              </div>
              <div className="tt-acts">
                <button id="photoExit">✕ Вихід</button>
                <button id="shutterBtn" aria-label="Зробити фото">📸</button>
              </div>
            </div>
            <div id="result" />
          </div>
          <div className="sheet" id="sheet" />
          <div id="toast" />
          <div id="benchModal" role="dialog" aria-modal="true" style={{"display":"none"}}>
            <div className="bench-card">
              <h3 id="benchTitle">Тест продуктивності FPS</h3>
              <div className="bench-track">
                <div id="benchBar" className="bench-fill" />
              </div>
              <div id="benchBody" className="info" />
              <button id="benchClose" className="wide primary" style={{"display":"none"}}>Закрити</button>
            </div>
          </div>
          <div id="roleModal" role="dialog" aria-modal="true" style={{"display":"none"}}>
            <div className="modal-card">
              <h3>Оберіть роль у 3D-світі</h3>
              <p className="muted">Можна змінити пізніше на карті у вкладці «Персонаж»</p>
              <div className="role-grid">
                <button data-role="civilian" className="role-btn">
                  <span className="r-ico">🚶</span>
                  <b>Просто людина</b>
                  <small>Пістолет у кишені · авто</small>
                </button>
                <button data-role="operator" className="role-btn">
                  <span className="r-ico">🎮</span>
                  <b>Оператор</b>
                  <small>Керування дронами FPV</small>
                </button>
                <button data-role="soldier" className="role-btn">
                  <span className="r-ico">🪖</span>
                  <b>Воєнний · МВГ</b>
                  <small>Збиває шахеди та дрони (ППО)</small>
                </button>
              </div>
              <button id="roleCancel" className="wide" style={{"marginTop":10}}>Скасувати</button>
            </div>
          </div>
          <div id="questModal" role="dialog" aria-modal="true" style={{"display":"none"}}>
            <div className="modal-card">
              <h3>📋 Завдання</h3>
              <div className="q-card">
                <b>🛡️ Машина ПВО (Авто-ЗРК з ракетами)</b>
                <small id="qDesc">Збити 50 шахедів З ТУРЕЛІ (падіння не рахується!). Нагорода: ракетна машина ПВО.</small>
                <div className="q-bar">
                  <div id="qBarFill" />
                </div>
                <div id="qStatus" className="q-stat">Збито з турелі: 0 / 50</div>
                <button id="qSpawnSam" className="wide q-go" style={{"display":"none"}}>🚀 Викликати машину ПВО</button>
              </div>
              <div className="q-arsenal">
                <div className="q-sec">🎯 Вибір зброї / техніки для стрільби</div>
                <div className="q-grid">
                  <button id="qPickRifle" className="q-opt">🔫 Автомат</button>
                  <button id="qPickBazooka" className="q-opt">🚀 Базука</button>
                  <button id="qPickTurret" className="q-opt">🚙 Турель МВГ</button>
                  <button id="qPickSam" className="q-opt">🛡️ Авто-ЗРК</button>
                </div>
              </div>
              <button id="questClose" className="wide" style={{"marginTop":10}}>Закрити</button>
            </div>
          </div>
          <div id="mpLabels" style={{"position":"fixed","inset":0,"pointerEvents":"none","zIndex":14,"overflow":"hidden"}} />
          <div id="mpModal" role="dialog" aria-modal="true" style={{"display":"none"}}>
            <div className="modal-card mp-card">
              <h3>🌐 Гра з друзями (Онлайн)</h3>
              <div id="mpBody" className="mp-body" />
              <button id="mpClose" className="wide" style={{"marginTop":10}}>Закрити</button>
            </div>
          </div>
          <div id="carModal" role="dialog" aria-modal="true" style={{"display":"none"}}>
            <div className="modal-card">
              <h3>🚘 Заспавнити транспорт</h3>
              <div className="car-grid">
                <button data-car="bmw" className="car-btn">
                  <b>BMW M5 F90</b>
                  <small>Швидкий седан</small>
                </button>
                <button data-car="mercedes" className="car-btn">
                  <b>Mercedes-AMG E63</b>
                  <small>Люкс седан</small>
                </button>
                <button data-car="sedan" className="car-btn">
                  <b>Toyota Camry</b>
                  <small>Міський седан</small>
                </button>
                <button data-car="suv" className="car-btn">
                  <b>SUV Позашляховик</b>
                  <small>Міцний джип</small>
                </button>
                <button data-car="sport" className="car-btn">
                  <b>Спорткар GT</b>
                  <small>Максимальна швидкість</small>
                </button>
                <button data-car="tcc" className="car-btn tcc-btn">
                  <b>🚐 Бус ТЦК</b>
                  <small>Жартівливий · діалог</small>
                </button>
                <button data-car="sam" id="carSamBtn" className="car-btn sam-btn">
                  <b>🚀 Авто-ЗРК (ППО)</b>
                  <small id="carSamSub">🔒 50 збить або 10 000 очок</small>
                </button>
              </div>
              <button id="carCancel" className="wide" style={{"marginTop":10}}>Закрити</button>
            </div>
          </div>
          <div id="dialogModal" role="dialog" aria-modal="true" style={{"display":"none"}}>
            <div className="modal-card dlg-card">
              <h3 id="dlgTitle">💬 Розмова</h3>
              <p id="dlgReply" className="dlg-reply" />
              <div id="dlgOpts" className="dlg-grid" />
              <button id="dlgClose" className="wide" style={{"marginTop":10}}>До побачення</button>
            </div>
          </div>
          <div id="contextLost" style={{"display":"none"}}>
            <div className="bench-card">
              <h3>Відновлення графіки…</h3>
              <p className="muted">WebGL контекст тимчасово втрачено. Зачекайте кілька секунд.</p>
            </div>
          </div>
        </div>
  );
}
