/* ============================================================
   LÓGICA GERAL DA FICHA
   ============================================================ */

function loadPortrait(input) {
    if (input.files && input.files[0]) {
        var reader = new FileReader();
        reader.onload = function(e) {
            document.getElementById('char-img').src = e.target.result;
            document.getElementById('char-img').style.display = 'block';
            document.getElementById('placeholder-icon').style.display = 'none';
        }
        reader.readAsDataURL(input.files[0]);
    }
}

function createClockSVG(id) {
    const svgNS = "http://www.w3.org/2000/svg";
    const svg = document.createElementNS(svgNS, "svg");
    svg.setAttribute("viewBox", "0 0 100 100");
    svg.setAttribute("class", "clock-container");
    svg.setAttribute("data-value", "0");
    svg.setAttribute("id", id);

    const paths = [
        "M 50 50 L 50 2 A 48 48 0 0 1 83.9 16.1 Z", "M 50 50 L 83.9 16.1 A 48 48 0 0 1 98 50 Z",
        "M 50 50 L 98 50 A 48 48 0 0 1 83.9 83.9 Z", "M 50 50 L 83.9 83.9 A 48 48 0 0 1 50 98 Z",
        "M 50 50 L 50 98 A 48 48 0 0 1 16.1 83.9 Z", "M 50 50 L 16.1 83.9 A 48 48 0 0 1 2 50 Z",
        "M 50 50 L 2 50 A 48 48 0 0 1 16.1 16.1 Z", "M 50 50 L 16.1 16.1 A 48 48 0 0 1 50 2 Z"
    ];

    paths.forEach((d, index) => {
        const path = document.createElementNS(svgNS, "path");
        path.setAttribute("d", d);
        path.setAttribute("class", "clock-slice");
        path.setAttribute("data-index", index + 1);
        path.onclick = function(e) { handleSliceClick(e, svg); };
        svg.appendChild(path);
    });
    return svg;
}

function handleSliceClick(e, svg) {
    e.stopPropagation();
    const clickedIndex = parseInt(e.target.getAttribute("data-index"));
    let currentValue = parseInt(svg.getAttribute("data-value"));
    currentValue = (clickedIndex > currentValue) ? clickedIndex : clickedIndex - 1;
    svg.setAttribute("data-value", currentValue);
    updateClockVisuals(svg, currentValue);
}

function updateClockVisuals(svg, val) {
    const slices = svg.querySelectorAll(".clock-slice");
    slices.forEach((slice, index) => {
        if (index < val) slice.classList.add("active");
        else slice.classList.remove("active");
    });
}

function addClockToSkill(btn) {
    const wrapper = document.createElement('div');
    wrapper.className = 'skill-clock-wrapper';
    const uniqueId = 'clock-' + Math.random().toString(36).substr(2, 9);
    const svg = createClockSVG(uniqueId);
    const removeBtn = document.createElement('div');
    removeBtn.innerText = 'x';
    removeBtn.style.textAlign = 'center'; removeBtn.style.cursor = 'pointer';
    removeBtn.style.fontSize = '10px'; removeBtn.style.color = '#c0392b';
    removeBtn.onclick = function() { wrapper.remove(); btn.style.display = 'inline-block'; };
    wrapper.appendChild(svg);
    wrapper.appendChild(removeBtn);
    const card = btn.closest('.skill-card');
    card.querySelector('.skill-desc').parentNode.insertBefore(wrapper, card.querySelector('.skill-desc'));
    btn.style.display = 'none';
}

// --- DADOS DINÂMICOS ---
const diceValues = ["d6", "d8", "d10", "d12", "d20"];
function updateStat(stat) {
    const baseSelect = document.getElementById(stat + '-base');
    const currSelect = document.getElementById(stat + '-curr');
    let baseIndex = diceValues.indexOf(baseSelect.value);
    let stepsDown = 0;

    if (stat === 'dex') {
        if (document.getElementById('cond-slow').checked) stepsDown++;
        if (document.getElementById('cond-enraged').checked) stepsDown++;
    }
    else if (stat === 'ins') {
        if (document.getElementById('cond-dazed').checked) stepsDown++;
        if (document.getElementById('cond-enraged').checked) stepsDown++;
    }
    else if (stat === 'mig') {
        if (document.getElementById('cond-weak').checked) stepsDown++;
        if (document.getElementById('cond-poisoned').checked) stepsDown++; 
    }
    else if (stat === 'wil') {
        if (document.getElementById('cond-shaken').checked) stepsDown++;
        if (document.getElementById('cond-poisoned').checked) stepsDown++; 
    }

    let newIndex = Math.max(0, baseIndex - stepsDown);
    currSelect.value = diceValues[newIndex];
}

let classCounter = 0; 

function updateCharLevel() {
    const levels = document.querySelectorAll('.level-select');
    let total = 0;
    levels.forEach(select => total += parseInt(select.value));
    document.getElementById('char-level').value = total;
}

function createSkillBox(id, initialName) {
    const skillsContainer = document.getElementById('skills-main-container');
    const box = document.createElement('div');
    box.className = 'fu-box skill-box-container';
    box.id = `skill-box-${id}`;
    const displayName = initialName ? initialName : `Nova Classe`;

    box.innerHTML = `
        <div class="fu-header collapsible" id="skill-header-${id}">Habilidades de ${displayName}</div>
        <div class="fu-body">
            <div id="skill-list-${id}">
                <div class="skill-placeholder" id="placeholder-${id}">Nenhuma habilidade adicionada.</div>
            </div>
            <button class="btn-add" onclick="addSkill(${id})" title="Adicionar Habilidade">+</button>
        </div>
    `;
    skillsContainer.appendChild(box);
    
    // Ativa o click na nova caixa de skill criada dinamicamente
    const header = box.querySelector('.fu-header.collapsible');
    header.addEventListener('click', function() {
        this.parentElement.classList.toggle('collapsed');
    });
}

function addNewClass(initialName = '', initialLevel = 1, initialBenefit = '') {
    const container = document.getElementById('class-container');
    classCounter++;
    const uniqueId = classCounter;
    const div = document.createElement('div');
    div.className = 'class-row';
    div.id = `class-row-${uniqueId}`;
    
    let options = '';
    for(let i=1; i<=10; i++) options += `<option value="${i}" ${i == initialLevel ? 'selected' : ''}>Nv ${i}</option>`;

    div.innerHTML = `
        <div style="display:flex; flex-direction:column; gap:2px;">
            <div style="display:flex; gap:10px; align-items:center;">
                <input type="text" placeholder="Nome da Classe" value="${initialName}" oninput="syncClassName(${uniqueId}, this.value)" style="font-weight:bold; color:var(--primary-color);">
                <select class="level-select" onchange="updateCharLevel()">${options}</select>
                <button class="btn-del" onclick="removeClass(${uniqueId})" title="Remover Classe">X</button>
            </div>
            <input type="text" class="class-benefit-input" placeholder="Benefícios Gratuitos..." value="${initialBenefit}">
        </div>
    `;
    
    container.appendChild(div);
    createSkillBox(uniqueId, initialName);
    updateCharLevel();
}

function syncClassName(id, name) {
    const header = document.getElementById(`skill-header-${id}`);
    if(header) header.innerText = name ? `Habilidades de ${name}` : `Habilidades de Nova Classe`;
}

function removeClass(id) {
    document.getElementById(`class-row-${id}`).remove();
    document.getElementById(`skill-box-${id}`).remove();
    updateCharLevel();
}

function addSkill(classId, name='', desc='', np=1, clock=null) {
    const placeholder = document.getElementById(`placeholder-${classId}`);
    if(placeholder) placeholder.style.display = 'none';

    const listContainer = document.getElementById(`skill-list-${classId}`);
    const div = document.createElement('div');
    div.className = 'skill-card';
    
    let npOptions = '';
    for(let i=1; i<=10; i++) npOptions += `<option value="${i}" ${i == np ? 'selected' : ''}>NP ${i}</option>`;

    div.innerHTML = `
        <div class="skill-card-header">
            <input type="text" class="skill-name" placeholder="Nome da Habilidade" value="${name}" style="font-weight: bold; width: 60%;">
            <div style="display:flex; align-items:center;">
                <select class="np-select skill-np">${npOptions}</select>
                <button class="btn-del-skill" onclick="this.closest('.skill-card').remove()">×</button>
            </div>
        </div>
        <div style="position:relative;">
             <textarea class="skill-desc" rows="2" placeholder="Descrição do efeito...">${desc}</textarea>
             <button class="btn-clock-skill" onclick="addClockToSkill(this)" ${clock ? 'style="display:none"' : ''}>⏱️ Add Relógio</button>
        </div>
    `;

    if (clock !== null) {
        const wrapper = document.createElement('div');
        wrapper.className = 'skill-clock-wrapper';
        const uniqueId = 'clock-load-' + Math.random().toString(36).substr(2, 9);
        const svg = createClockSVG(uniqueId);
        svg.setAttribute('data-value', clock);
        updateClockVisuals(svg, clock);
        
        const removeBtn = document.createElement('div');
        removeBtn.innerText = 'x';
        removeBtn.style.textAlign = 'center'; removeBtn.style.cursor = 'pointer';
        removeBtn.style.fontSize = '10px'; removeBtn.style.color = '#c0392b';
        removeBtn.onclick = function() { wrapper.remove(); div.querySelector('.btn-clock-skill').style.display = 'inline-block'; };
        
        wrapper.appendChild(svg);
        wrapper.appendChild(removeBtn);
        div.querySelector('.skill-desc').parentNode.insertBefore(wrapper, div.querySelector('.skill-desc'));
    }

    listContainer.appendChild(div);
}

function addSpell(name='', pm='', target='', dur='', desc='') {
    const container = document.getElementById('spells-container');
    const div = document.createElement('div');
    div.className = 'spell-container-row';
    div.innerHTML = `
        <div class="spell-top-row">
            <input type="text" class="spell-input spell-name" placeholder="Ex: Bola de Fogo" value="${name}">
            <input type="text" class="spell-input-small spell-pm" placeholder="0" value="${pm}">
            <input type="text" class="spell-input spell-target" placeholder="Ex: 1 Criatura" value="${target}">
            <input type="text" class="spell-input spell-dur" placeholder="Ex: Instantâneo" value="${dur}">
            <button class="btn-del" onclick="this.closest('.spell-container-row').remove()">X</button>
        </div>
        <div class="spell-desc-row">
            <textarea class="spell-desc" placeholder="Descrição, cálculo de dano e efeitos...">${desc}</textarea>
        </div>
    `;
    container.appendChild(div);
}

function addHeroic() {
    const container = document.getElementById('heroic-container');
    const div = document.createElement('div');
    div.className = 'skill-card';
    div.innerHTML = `
        <div class="skill-card-header">
            <input type="text" class="skill-name" placeholder="Nome do Poder Heroico" style="font-weight: bold; width: 75%; color: #1a472a;">
            <button class="btn-del-skill" onclick="this.closest('.skill-card').remove()">×</button>
        </div>
        <div style="position:relative;">
            <textarea class="skill-desc" rows="2" placeholder="Efeito..."></textarea>
            <button class="btn-clock-skill" onclick="addClockToSkill(this)">⏱️ Add Relógio</button>
        </div>
    `;
    container.appendChild(div);
}

function addBond() {
    const container = document.getElementById('bond-container');
    if (container.children.length >= 6) { alert("Máximo de 6 laços permitido."); return; }
    const div = document.createElement('div');
    div.className = 'bond-row';
    div.innerHTML = `
        <input type="text" placeholder="Nome do Laço...">
        <div class="bond-checks">
            <label><input type="checkbox"> Admir.</label><label><input type="checkbox"> Leald.</label><label><input type="checkbox"> Afeto</label>
            <span style="color:#ccc">|</span>
            <label><input type="checkbox"> Infer.</label><label><input type="checkbox"> Desc.</label><label><input type="checkbox"> Ódio</label>
        </div>
        <button class="btn-del" onclick="removeBond(this)">X</button>
    `;
    container.appendChild(div);
    if (container.children.length >= 6) document.getElementById('btn-add-bond').style.display = 'none';
}

function removeBond(btn) {
    btn.parentElement.remove();
    document.getElementById('btn-add-bond').style.display = 'flex';
}

/* ============================================================
   SISTEMA DE SAVE / LOAD (JSON)
   ============================================================ */

function saveSheet() {
    const data = {
        header: {
            name: document.getElementById('char-name').value,
            pronouns: document.getElementById('char-pronouns').value,
            identity: document.getElementById('char-identity').value,
            theme: document.getElementById('char-theme').value,
            origin: document.getElementById('char-origin').value,
            portrait: document.getElementById('char-img').src,
        },
        stats: {
            dexBase: document.getElementById('dex-base').value,
            dexCurr: document.getElementById('dex-curr').value,
            insBase: document.getElementById('ins-base').value,
            insCurr: document.getElementById('ins-curr').value,
            migBase: document.getElementById('mig-base').value,
            migCurr: document.getElementById('mig-curr').value,
            wilBase: document.getElementById('wil-base').value,
            wilCurr: document.getElementById('wil-curr').value,
        },
        conditions: {
            slow: document.getElementById('cond-slow').checked,
            dazed: document.getElementById('cond-dazed').checked,
            weak: document.getElementById('cond-weak').checked,
            shaken: document.getElementById('cond-shaken').checked,
            enraged: document.getElementById('cond-enraged').checked,
            poisoned: document.getElementById('cond-poisoned').checked,
        },
        vitals: {
            hpMax: document.getElementById('hp-max').value,
            hpCurr: document.getElementById('hp-curr').value,
            mpMax: document.getElementById('mp-max').value,
            mpCurr: document.getElementById('mp-curr').value,
            ipMax: document.getElementById('ip-max').value,
            ipCurr: document.getElementById('ip-curr').value,
            fabula: document.getElementById('fabula-points').value,
            xp: document.getElementById('xp-total').value,
            def: document.getElementById('def-val').value,
            mdef: document.getElementById('mdef-val').value,
            init: document.getElementById('init-val').value
        },
        equipment: {
            prof: {
                armor: document.getElementById('eq-chk-armor').checked,
                shield: document.getElementById('eq-chk-shield').checked,
                melee: document.getElementById('eq-chk-melee').checked,
                ranged: document.getElementById('eq-chk-ranged').checked
            },
            main: { name: document.getElementById('eq-main-name').value, desc: document.getElementById('eq-main-desc').value },
            off: { name: document.getElementById('eq-off-name').value, desc: document.getElementById('eq-off-desc').value },
            armor: { name: document.getElementById('eq-armor-name').value, desc: document.getElementById('eq-armor-desc').value },
            acc: { name: document.getElementById('eq-acc-name').value, desc: document.getElementById('eq-acc-desc').value },
            zenit: document.getElementById('zenit-val').value
        },
        rituals: {
            clock: document.getElementById('ritual-clock-container').querySelector('svg').getAttribute('data-value'),
            text: document.getElementById('rituals-text').value,
            disciplines: {
                arc: document.getElementById('rit-arc').checked,
                chi: document.getElementById('rit-chi').checked,
                ele: document.getElementById('rit-ele').checked,
                ent: document.getElementById('rit-ent').checked,
                rit: document.getElementById('rit-rit').checked,
                spi: document.getElementById('rit-spi').checked
            }
        },
        backpack: document.getElementById('backpack-text').value,
        optionalRules: document.getElementById('optional-rules-text').value,

        classes: [],
        bonds: [],
        heroics: [],
        spells: []
    };

    // Save Classes
    document.querySelectorAll('.class-row').forEach(row => {
        const id = row.id.replace('class-row-', '');
        const nameInput = row.querySelector('input[placeholder="Nome da Classe"]');
        const benefitInput = row.querySelector('.class-benefit-input');
        const levelSelect = row.querySelector('.level-select');
        
        const name = nameInput ? nameInput.value : "";
        const level = levelSelect ? levelSelect.value : "1";
        const benefit = benefitInput ? benefitInput.value : "";

        const skillList = document.getElementById(`skill-list-${id}`);
        const skills = [];
        if(skillList) {
            skillList.querySelectorAll('.skill-card').forEach(card => {
                const skillName = card.querySelector('.skill-name').value;
                const skillDesc = card.querySelector('.skill-desc').value;
                const skillNP = card.querySelector('.skill-np').value;
                let clockVal = null;
                const clockSvg = card.querySelector('.clock-container');
                if(clockSvg) clockVal = clockSvg.getAttribute('data-value');
                skills.push({ name: skillName, desc: skillDesc, np: skillNP, clock: clockVal });
            });
        }
        data.classes.push({ id, name, level, benefit, skills });
    });

    // Save Bonds
    document.querySelectorAll('.bond-row').forEach(row => {
        const name = row.querySelector('input[type="text"]').value;
        const checks = [];
        row.querySelectorAll('input[type="checkbox"]').forEach(chk => checks.push(chk.checked));
        data.bonds.push({ name, checks });
    });

    // Save Heroics
    document.querySelectorAll('#heroic-container .skill-card').forEach(card => {
        const name = card.querySelector('.skill-name').value;
        const desc = card.querySelector('.skill-desc').value;
        let clockVal = null;
        const clockSvg = card.querySelector('.clock-container');
        if(clockSvg) clockVal = clockSvg.getAttribute('data-value');
        data.heroics.push({ name, desc, clock: clockVal });
    });

    // Save Spells (Novo formato com Descrição)
    document.querySelectorAll('.spell-container-row').forEach(row => {
        data.spells.push({
            name: row.querySelector('.spell-name').value,
            pm: row.querySelector('.spell-pm').value,
            target: row.querySelector('.spell-target').value,
            dur: row.querySelector('.spell-dur').value,
            desc: row.querySelector('.spell-desc').value
        });
    });

    const jsonStr = JSON.stringify(data, null, 2);
    const blob = new Blob([jsonStr], { type: "application/json" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `Ficha_Fabula_${data.header.name || 'Personagem'}.json`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
}

function loadSheet(input) {
    if (!input.files || !input.files[0]) return;
    const reader = new FileReader();
    reader.onload = function(e) {
        const data = JSON.parse(e.target.result);
        
        // --- LOAD SIMPLES ---
        if(data.header) {
            document.getElementById('char-name').value = data.header.name || '';
            document.getElementById('char-pronouns').value = data.header.pronouns || '';
            document.getElementById('char-identity').value = data.header.identity || '';
            document.getElementById('char-theme').value = data.header.theme || '';
            document.getElementById('char-origin').value = data.header.origin || '';
            if (data.header.portrait && data.header.portrait.length > 100) {
                document.getElementById('char-img').src = data.header.portrait;
                document.getElementById('char-img').style.display = 'block';
                document.getElementById('placeholder-icon').style.display = 'none';
            }
        }
        if(data.stats) {
            document.getElementById('dex-base').value = data.stats.dexBase;
            document.getElementById('dex-curr').value = data.stats.dexCurr;
            document.getElementById('ins-base').value = data.stats.insBase;
            document.getElementById('ins-curr').value = data.stats.insCurr;
            document.getElementById('mig-base').value = data.stats.migBase;
            document.getElementById('mig-curr').value = data.stats.migCurr;
            document.getElementById('wil-base').value = data.stats.wilBase;
            document.getElementById('wil-curr').value = data.stats.wilCurr;
        }
        if(data.conditions) {
            document.getElementById('cond-slow').checked = data.conditions.slow;
            document.getElementById('cond-dazed').checked = data.conditions.dazed;
            document.getElementById('cond-weak').checked = data.conditions.weak;
            document.getElementById('cond-shaken').checked = data.conditions.shaken;
            document.getElementById('cond-enraged').checked = data.conditions.enraged;
            document.getElementById('cond-poisoned').checked = data.conditions.poisoned;
        }
        if(data.vitals) {
            document.getElementById('hp-max').value = data.vitals.hpMax;
            document.getElementById('hp-curr').value = data.vitals.hpCurr;
            document.getElementById('mp-max').value = data.vitals.mpMax;
            document.getElementById('mp-curr').value = data.vitals.mpCurr;
            document.getElementById('ip-max').value = data.vitals.ipMax || 6;
            document.getElementById('ip-curr').value = data.vitals.ipCurr;
            document.getElementById('fabula-points').value = data.vitals.fabula;
            document.getElementById('xp-total').value = data.vitals.xp;
            document.getElementById('def-val').value = data.vitals.def;
            document.getElementById('mdef-val').value = data.vitals.mdef;
            document.getElementById('init-val').value = data.vitals.init;
        }
        if(data.equipment) {
            document.getElementById('eq-chk-armor').checked = data.equipment.prof.armor;
            document.getElementById('eq-chk-shield').checked = data.equipment.prof.shield;
            document.getElementById('eq-chk-melee').checked = data.equipment.prof.melee;
            document.getElementById('eq-chk-ranged').checked = data.equipment.prof.ranged;
            
            document.getElementById('eq-main-name').value = data.equipment.main.name;
            document.getElementById('eq-main-desc').value = data.equipment.main.desc;
            document.getElementById('eq-off-name').value = data.equipment.off.name;
            document.getElementById('eq-off-desc').value = data.equipment.off.desc;
            document.getElementById('eq-armor-name').value = data.equipment.armor.name;
            document.getElementById('eq-armor-desc').value = data.equipment.armor.desc;
            document.getElementById('eq-acc-name').value = data.equipment.acc.name;
            document.getElementById('eq-acc-desc').value = data.equipment.acc.desc;
            document.getElementById('zenit-val').value = data.equipment.zenit;
        }

        // --- LOAD LISTAS ---
        document.getElementById('class-container').innerHTML = '';
        document.getElementById('skills-main-container').innerHTML = '';
        document.getElementById('bond-container').innerHTML = '';
        document.getElementById('heroic-container').innerHTML = '';
        document.getElementById('spells-container').innerHTML = '';
        classCounter = 0;

        if(data.classes && data.classes.length > 0) {
            data.classes.forEach(cls => {
                addNewClass(cls.name, cls.level, cls.benefit);
                const currentId = classCounter; 
                if(cls.skills) {
                    cls.skills.forEach(sk => {
                        addSkill(currentId, sk.name, sk.desc, sk.np, sk.clock);
                    });
                }
            });
        } else { addNewClass('', 1, ''); }

        if(data.spells) {
            data.spells.forEach(sp => {
                addSpell(sp.name, sp.pm, sp.target, sp.dur, sp.desc || '');
            });
        }

        if(data.bonds) {
            data.bonds.forEach(bond => {
                addBond();
                const rows = document.querySelectorAll('.bond-row');
                const lastRow = rows[rows.length - 1];
                lastRow.querySelector('input[type="text"]').value = bond.name;
                const checkboxes = lastRow.querySelectorAll('input[type="checkbox"]');
                bond.checks.forEach((val, i) => { if(checkboxes[i]) checkboxes[i].checked = val; });
            });
        } else { document.getElementById('btn-add-bond').style.display = 'flex'; }

        if(data.heroics) {
            data.heroics.forEach(hero => {
                const container = document.getElementById('heroic-container');
                const div = document.createElement('div');
                div.className = 'skill-card';
                div.innerHTML = `
                    <div class="skill-card-header">
                        <input type="text" class="skill-name" value="${hero.name}" placeholder="Nome do Poder Heroico" style="font-weight: bold; width: 75%; color: #1a472a;">
                        <button class="btn-del-skill" onclick="this.closest('.skill-card').remove()">×</button>
                    </div>
                    <div style="position:relative;">
                        <textarea class="skill-desc" rows="2" placeholder="Efeito...">${hero.desc}</textarea>
                        <button class="btn-clock-skill" onclick="addClockToSkill(this)" ${hero.clock !== null ? 'style="display:none"' : ''}>⏱️ Add Relógio</button>
                    </div>
                `;
                if (hero.clock !== null) {
                    const wrapper = document.createElement('div');
                    wrapper.className = 'skill-clock-wrapper';
                    const uniqueId = 'clock-hero-load-' + Math.random().toString(36).substr(2, 9);
                    const svg = createClockSVG(uniqueId);
                    svg.setAttribute('data-value', hero.clock);
                    updateClockVisuals(svg, hero.clock);
                    const removeBtn = document.createElement('div');
                    removeBtn.innerText = 'x';
                    removeBtn.style.textAlign = 'center'; removeBtn.style.cursor = 'pointer';
                    removeBtn.style.fontSize = '10px'; removeBtn.style.color = '#c0392b';
                    removeBtn.onclick = function() { wrapper.remove(); div.querySelector('.btn-clock-skill').style.display = 'inline-block'; };
                    wrapper.appendChild(svg);
                    wrapper.appendChild(removeBtn);
                    div.querySelector('.skill-desc').parentNode.insertBefore(wrapper, div.querySelector('.skill-desc'));
                }
                container.appendChild(div);
            });
        }

        if(data.rituals) {
            const mainClock = document.getElementById('ritual-clock-container').querySelector('svg');
            if(mainClock) {
                mainClock.setAttribute('data-value', data.rituals.clock || 0);
                updateClockVisuals(mainClock, data.rituals.clock || 0);
            }
            document.getElementById('rituals-text').value = data.rituals.text || '';
            document.getElementById('rit-arc').checked = data.rituals.disciplines.arc;
            document.getElementById('rit-chi').checked = data.rituals.disciplines.chi;
            document.getElementById('rit-ele').checked = data.rituals.disciplines.ele;
            document.getElementById('rit-ent').checked = data.rituals.disciplines.ent;
            document.getElementById('rit-rit').checked = data.rituals.disciplines.rit;
            document.getElementById('rit-spi').checked = data.rituals.disciplines.spi;
        }
        
        document.getElementById('backpack-text').value = data.backpack || '';
        document.getElementById('optional-rules-text').value = data.optionalRules || '';

        updateCharLevel();
    };
    reader.readAsText(input.files[0]);
}

window.onload = function() {
    addNewClass('', 1, '');
    addBond(); addBond(); addBond();
    document.getElementById('ritual-clock-container').appendChild(createClockSVG('main-ritual-clock'));

    // Lógica para Expandir/Recolher
    document.querySelectorAll('.fu-header.collapsible').forEach(header => {
        header.addEventListener('click', function() {
            const box = this.parentElement;
            box.classList.toggle('collapsed');
        });
    });
};