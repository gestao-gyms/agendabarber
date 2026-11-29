// holograms.js — Projeções Holográficas 3D Wireframe Dupla Cor (viewBox="0 0 240 190")

function buildEmitterBase(uid, mode = 'barber') {
  const c1 = mode === 'salon' ? '#F4A8C4' : '#00F2FE';
  const c2 = mode === 'salon' ? '#C084FC' : '#00FF9D';

  return `
    <defs>
      <linearGradient id="beam-${uid}" x1="120" y1="168" x2="120" y2="28" gradientUnits="userSpaceOnUse">
        <stop offset="0%" stop-color="${c1}" stop-opacity="0.22"/>
        <stop offset="55%" stop-color="${c2}" stop-opacity="0.08"/>
        <stop offset="100%" stop-color="${c1}" stop-opacity="0"/>
      </linearGradient>
    </defs>

    <!-- Feixe cônico translúcido iluminando de baixo para cima -->
    <polygon points="48,168 192,168 164,28 76,28" fill="url(#beam-${uid})" class="holo-beam"/>

    <!-- Scanlines horizontais sutis de interferência -->
    <g class="holo-scanlines" opacity="0.22">
      <line x1="56" y1="54" x2="184" y2="54" stroke="${c1}" stroke-width="0.7" stroke-dasharray="3 5"/>
      <line x1="48" y1="88" x2="192" y2="88" stroke="${c2}" stroke-width="0.7" stroke-dasharray="4 6"/>
      <line x1="44" y1="122" x2="196" y2="122" stroke="${c1}" stroke-width="0.7" stroke-dasharray="2 6"/>
    </g>

    <!-- Partículas flutuantes -->
    <g class="holo-particles">
      <circle cx="52" cy="72" r="1.8" fill="${c1}" class="holo-spark holo-spark-1"/>
      <circle cx="188" cy="60" r="2" fill="${c2}" class="holo-spark holo-spark-2"/>
      <circle cx="176" cy="118" r="1.6" fill="${c1}" class="holo-spark holo-spark-1"/>
      <circle cx="60" cy="134" r="1.6" fill="${c2}" class="holo-spark holo-spark-2"/>
    </g>

    <!-- Base emissora dupla em y="168" -->
    <g class="holo-base">
      <ellipse cx="120" cy="168" rx="76" ry="12" stroke="${c1}" stroke-width="1.6" fill="${c1}" fill-opacity="0.07"/>
      <ellipse cx="120" cy="168" rx="48" ry="6.5" stroke="${c2}" stroke-width="1.4" fill="${c2}" fill-opacity="0.14"/>
      <line x1="44" y1="168" x2="196" y2="168" stroke="${c1}" stroke-width="0.9" stroke-opacity="0.35" stroke-dasharray="3 4"/>
    </g>
  `;
}

export const HOLOGRAMS = {
  // Mini hologramas do Passaporte VIP no Hero
  miniBarber: () => `
    <svg viewBox="0 0 80 80" fill="none" class="holo-svg holo-mini-svg" aria-hidden="true">
      <g class="holo-float">
        <rect x="28" y="12" width="24" height="46" rx="12" class="holo-stroke-cyan" stroke-width="1.8"/>
        <path d="M29 24L51 34M29 36L51 46" class="holo-stroke-gold" stroke-width="2" stroke-linecap="round"/>
        <path d="M24 12H56M24 58H56" class="holo-stroke-emerald" stroke-width="2" stroke-linecap="round"/>
      </g>
      <ellipse cx="40" cy="69" rx="22" ry="4" stroke="#00F2FE" stroke-width="1.4" fill="#00F2FE" fill-opacity="0.1"/>
    </svg>
  `,

  miniSalon: () => `
    <svg viewBox="0 0 80 80" fill="none" class="holo-svg holo-mini-svg" aria-hidden="true">
      <g class="holo-float">
        <path d="M40 12L46 32L66 38L46 44L40 64L34 44L14 38L34 32L40 12Z" class="holo-stroke-rose" stroke-width="1.8"/>
        <circle cx="40" cy="38" r="7" class="holo-stroke-cyan" stroke-width="1.5"/>
      </g>
      <ellipse cx="40" cy="69" rx="22" ry="4" stroke="#F4A8C4" stroke-width="1.4" fill="#F4A8C4" fill-opacity="0.1"/>
    </svg>
  `,

  // =========================================================
  // 5 HOLOGRAMAS EXCLUSIVOS — BARBEARIA
  // =========================================================

  // 1. Degradê Navalhado: perfil geométrico + 3 zonas (0, 1, 2) + máquina wireframe com feixe laser
  fade: () => `
    <svg viewBox="0 0 240 190" fill="none" class="holo-svg" aria-hidden="true">
      ${buildEmitterBase('fade', 'barber')}
      <g class="holo-float">
        <!-- Perfil masculino em wireframe geométrico -->
        <path d="M78 148V128C70 118 68 102 71 84C74 52 96 30 128 28C156 26 174 46 176 72L184 86L175 94C175 112 167 126 152 132V148"
          class="holo-stroke-cyan" stroke-width="2" stroke-linejoin="round"/>
        <path d="M90 46C112 35 144 36 164 52" class="holo-stroke-emerald" stroke-width="1.5" stroke-dasharray="4 4"/>

        <!-- 3 zonas de transição do fade (0, 1, 2) em barras neon -->
        <g>
          <text x="58" y="75" fill="#00F2FE" font-size="8" font-family="Space Grotesk, monospace" font-weight="700">2</text>
          <path d="M74 72C98 65 128 65 144 72" class="holo-fade-line holo-fade-1" stroke-width="2.6" stroke-linecap="round"/>

          <text x="56" y="93" fill="#00FF9D" font-size="8" font-family="Space Grotesk, monospace" font-weight="700">1</text>
          <path d="M72 90C96 84 126 84 142 90" class="holo-fade-line holo-fade-2" stroke-width="2.6" stroke-linecap="round"/>

          <text x="56" y="111" fill="#F5B041" font-size="8" font-family="Space Grotesk, monospace" font-weight="700">0</text>
          <path d="M72 108C94 102 122 102 138 108" class="holo-fade-line holo-fade-3" stroke-width="2.6" stroke-linecap="round"/>
        </g>

        <!-- Máquina de corte wireframe deslizando com feixe laser de acabamento -->
        <g class="holo-blade-move">
          <rect x="144" y="68" width="20" height="38" rx="6" class="holo-stroke-gold" stroke-width="1.9"/>
          <path d="M147 68V59H161V68" class="holo-stroke-cyan" stroke-width="1.7"/>
          <path d="M149 54V59M154 54V59M159 54V59" class="holo-stroke-emerald" stroke-width="1.6" stroke-linecap="round"/>
          <line x1="126" y1="62" x2="147" y2="62" stroke="#F5B041" stroke-width="1.4" stroke-dasharray="3 2"/>
        </g>
      </g>
    </svg>
  `,

  // 2. Nevou / Platinado Global: topete em malha triangular iluminada + cristais orbitando
  nevou: () => `
    <svg viewBox="0 0 240 190" fill="none" class="holo-svg" aria-hidden="true">
      ${buildEmitterBase('nevou', 'barber')}
      <g class="holo-float">
        <!-- Cabeça wireframe frontal -->
        <path d="M84 148L88 124C79 114 77 96 81 78C85 50 103 36 120 36C137 36 155 50 159 78C163 96 161 114 152 124L156 148"
          class="holo-stroke-cyan" stroke-width="2"/>

        <!-- Topete texturizado em malha triangular elétrica -->
        <g class="holo-energy-pulse">
          <polygon points="88,64 104,34 120,56 136,34 152,64 136,76 104,76" class="holo-stroke-ice" stroke-width="2" fill="#00F2FE" fill-opacity="0.1"/>
          <line x1="104" y1="34" x2="136" y2="34" class="holo-stroke-cyan" stroke-width="1.6"/>
          <line x1="88" y1="64" x2="152" y2="64" class="holo-stroke-emerald" stroke-width="1.5"/>
          <line x1="120" y1="30" x2="120" y2="76" class="holo-stroke-ice" stroke-width="1.6"/>
          <line x1="104" y1="34" x2="104" y2="76" class="holo-stroke-cyan" stroke-width="1.2"/>
          <line x1="136" y1="34" x2="136" y2="76" class="holo-stroke-cyan" stroke-width="1.2"/>
        </g>

        <!-- Cristais / faíscas de descoloração orbitando -->
        <path d="M62 52L66 59L73 63L66 67L62 74L58 67L51 63L58 59Z" class="holo-spark holo-spark-1"/>
        <path d="M178 44L182 51L189 55L182 59L178 66L174 59L167 55L174 51Z" class="holo-spark holo-spark-2"/>
        <polygon points="176,92 181,98 176,104 171,98" fill="#F5B041" class="holo-spark holo-spark-1"/>
      </g>
    </svg>
  `,

  // 3. Corte Todo na Tesoura: penteado clássico + tesoura articulada + linhas guia no topo
  scissor: () => `
    <svg viewBox="0 0 240 190" fill="none" class="holo-svg" aria-hidden="true">
      ${buildEmitterBase('scissor', 'barber')}
      <g class="holo-float">
        <!-- Silhueta de penteado clássico + linhas guia de simetria -->
        <path d="M68 138C68 96 82 50 118 42C150 35 170 52 170 76" class="holo-stroke-cyan" stroke-width="2" stroke-linecap="round"/>
        <path d="M82 104C94 74 118 60 150 62" class="holo-stroke-emerald" stroke-width="1.6" stroke-dasharray="5 4"/>
        <path d="M96 34H152M124 26V44" class="holo-stroke-gold" stroke-width="1.3" stroke-dasharray="3 3"/>

        <!-- Tesoura profissional wireframe articulada -->
        <g transform="translate(122, 98)">
          <g class="holo-blade-top">
            <circle cx="-28" cy="25" r="10.5" class="holo-stroke-gold" stroke-width="2"/>
            <path d="M-20 18L38 -28" class="holo-stroke-cyan" stroke-width="2.4" stroke-linecap="round"/>
          </g>
          <g class="holo-blade-bottom">
            <circle cx="26" cy="27" r="10.5" class="holo-stroke-gold" stroke-width="2"/>
            <path d="M18 19L-32 -25" class="holo-stroke-emerald" stroke-width="2.4" stroke-linecap="round"/>
          </g>
          <circle cx="0" cy="0" r="3.5" fill="#F5B041"/>
        </g>
      </g>
    </svg>
  `,

  // 4. Reflexo Alinhado + Sobrancelha: rosto frontal + mira laser facial + mechas
  reflex: () => `
    <svg viewBox="0 0 240 190" fill="none" class="holo-svg" aria-hidden="true">
      ${buildEmitterBase('reflex', 'barber')}
      <g class="holo-float">
        <!-- Rosto wireframe frontal -->
        <path d="M82 64C82 44 98 32 120 32C142 32 158 44 158 64V100C158 124 142 140 120 140C98 140 82 124 82 100V64Z"
          class="holo-stroke-cyan" stroke-width="2"/>

        <!-- Mechas iluminadas no topo em esmeralda e ciano -->
        <path d="M92 44L100 24M110 38L114 20M130 38L134 20M148 44L154 26" class="holo-stroke-emerald" stroke-width="2.2" stroke-linecap="round"/>
        <path d="M100 42L106 26M120 38V20M140 42L144 26" class="holo-stroke-cyan" stroke-width="1.6" stroke-linecap="round"/>

        <!-- Sobrancelhas geométricas -->
        <path d="M92 76L112 73M148 76L128 73" class="holo-stroke-gold" stroke-width="2.4" stroke-linecap="round"/>

        <!-- Mira laser de simetria facial varrendo horizontalmente -->
        <g class="holo-laser-slide">
          <line x1="64" y1="75" x2="176" y2="75" stroke="#00FF9D" stroke-width="1.5" stroke-dasharray="4 3"/>
          <line x1="120" y1="54" x2="120" y2="96" stroke="#00F2FE" stroke-width="1.4"/>
          <circle cx="120" cy="75" r="8" stroke="#F5B041" stroke-width="1.2" stroke-dasharray="2 2"/>
        </g>
      </g>
    </svg>
  `,

  // 5. Barba Terapia + Toalha Quente: mandíbula esmeralda + navalha aberta + 3 ondas de vapor
  beard: () => `
    <svg viewBox="0 0 240 190" fill="none" class="holo-svg" aria-hidden="true">
      ${buildEmitterBase('beard', 'barber')}
      <g class="holo-float">
        <!-- Mandíbula e barba desenhada em wireframe esmeralda -->
        <path d="M80 80C80 108 94 140 120 144C146 140 160 108 160 80L148 95C138 103 130 106 120 106C110 106 102 103 92 95L80 80Z"
          class="holo-stroke-emerald" stroke-width="2.2" stroke-linejoin="round"/>
        <path d="M100 116H140" class="holo-stroke-cyan" stroke-width="1.7" stroke-linecap="round"/>

        <!-- Navalha clássica aberta deslizando no contorno da bochecha -->
        <g class="holo-blade-move">
          <path d="M144 78L178 52" class="holo-stroke-gold" stroke-width="2.6" stroke-linecap="round"/>
          <path d="M134 86L154 70L158 76L138 92Z" class="holo-stroke-ice" stroke-width="1.6"/>
          <circle cx="144" cy="78" r="2.2" fill="#F5B041"/>
        </g>

        <!-- 3 ondas curvas de vapor quente subindo continuamente -->
        <path d="M92 64C88 55 96 47 92 38" class="holo-steam holo-steam-1" stroke-width="2" stroke-linecap="round"/>
        <path d="M120 58C116 49 124 41 120 32" class="holo-steam holo-steam-2" stroke-width="2" stroke-linecap="round"/>
        <path d="M148 64C144 55 152 47 148 38" class="holo-steam holo-steam-3" stroke-width="2" stroke-linecap="round"/>
      </g>
    </svg>
  `,

  // =========================================================
  // 5 HOLOGRAMAS EXCLUSIVOS — SALÃO DE BELEZA
  // =========================================================

  highlights: () => `
    <svg viewBox="0 0 240 190" fill="none" class="holo-svg" aria-hidden="true">
      ${buildEmitterBase('highlights', 'salon')}
      <g class="holo-float">
        <path d="M80 142C76 96 92 40 120 32C148 40 164 96 160 142" class="holo-stroke-rose" stroke-width="2.2" stroke-linecap="round"/>
        <path d="M96 140C94 102 104 58 120 46C136 58 146 102 144 140" class="holo-stroke-lilac holo-energy-pulse" stroke-width="1.9" stroke-dasharray="6 4"/>
        <path d="M108 140C110 108 114 78 120 66C126 78 130 108 132 140" class="holo-stroke-cyan" stroke-width="1.6"/>
        <path d="M172 48L175 54L181 57L175 60L172 66L169 60L163 57L169 54Z" class="holo-spark holo-spark-1"/>
      </g>
    </svg>
  `,

  blowout: () => `
    <svg viewBox="0 0 240 190" fill="none" class="holo-svg" aria-hidden="true">
      ${buildEmitterBase('blowout', 'salon')}
      <g class="holo-float">
        <path d="M68 68H126L138 60V88L126 80H68C60 80 56 74 56 74C56 74 60 68 68 68Z" class="holo-stroke-rose" stroke-width="2"/>
        <path d="M80 80L74 122H88L94 80" class="holo-stroke-lilac" stroke-width="2" stroke-linejoin="round"/>
        <path d="M148 66C160 60 168 70 180 64" class="holo-steam holo-steam-1" stroke-width="2" stroke-linecap="round"/>
        <path d="M148 76C162 70 170 80 184 74" class="holo-steam holo-steam-2" stroke-width="2" stroke-linecap="round"/>
        <path d="M148 86C158 81 166 90 178 84" class="holo-steam holo-steam-3" stroke-width="2" stroke-linecap="round"/>
      </g>
    </svg>
  `,

  brows: () => `
    <svg viewBox="0 0 240 190" fill="none" class="holo-svg" aria-hidden="true">
      ${buildEmitterBase('brows', 'salon')}
      <g class="holo-float">
        <path d="M72 78C96 55 132 53 166 70" class="holo-stroke-rose" stroke-width="2.5" stroke-linecap="round"/>
        <path d="M84 98C104 86 134 86 152 98C134 110 104 110 84 98Z" class="holo-stroke-cyan" stroke-width="1.9"/>
        <circle cx="118" cy="98" r="6.5" class="holo-stroke-lilac" stroke-width="1.9"/>
        <g class="holo-laser-slide">
          <line x1="118" y1="42" x2="118" y2="120" class="holo-stroke-rose" stroke-width="1.5" stroke-dasharray="4 3"/>
          <line x1="64" y1="70" x2="174" y2="70" class="holo-stroke-cyan" stroke-width="1.3"/>
        </g>
      </g>
    </svg>
  `,

  nails: () => `
    <svg viewBox="0 0 240 190" fill="none" class="holo-svg" aria-hidden="true">
      ${buildEmitterBase('nails', 'salon')}
      <g class="holo-float">
        <path d="M86 142V92C86 86 94 86 94 92V112M94 88V60C94 54 104 54 104 60V108M104 56V46C104 40 116 40 116 46V106M116 54V50C116 44 128 44 128 50V108M128 74V66C128 60 138 60 138 66V116L130 142"
          class="holo-stroke-rose" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/>
        <circle cx="99" cy="56" r="3.6" class="holo-spark holo-spark-1"/>
        <circle cx="110" cy="43" r="4.2" class="holo-spark holo-spark-2"/>
        <circle cx="122" cy="47" r="3.6" class="holo-spark holo-spark-1"/>
      </g>
    </svg>
  `,

  skin: () => `
    <svg viewBox="0 0 240 190" fill="none" class="holo-svg" aria-hidden="true">
      ${buildEmitterBase('skin', 'salon')}
      <g class="holo-float">
        <path d="M86 64C86 44 100 32 120 32C140 32 154 44 154 64V102C154 124 140 140 120 140C100 140 86 124 86 102V64Z"
          class="holo-stroke-rose" stroke-width="2"/>
        <circle cx="120" cy="84" r="24" class="holo-stroke-cyan holo-energy-pulse" stroke-width="1.6" stroke-dasharray="5 4"/>
        <circle cx="120" cy="84" r="36" class="holo-stroke-lilac" stroke-width="1.4" stroke-dasharray="3 6"/>
        <circle cx="68" cy="64" r="3" class="holo-spark holo-spark-1"/>
        <circle cx="170" cy="78" r="3" class="holo-spark holo-spark-2"/>
      </g>
    </svg>
  `
};
