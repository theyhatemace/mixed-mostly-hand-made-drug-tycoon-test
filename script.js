(() => {
  'use strict';

  // ---------- Enhanced State ----------
  const state = {
    money: 0,
    totalEarned: 0,
    gems: 0,
    rebirthCoins: 0,
    research: 0, // New secret currency
    reputation: 0, // NPC relationship currency
    
    // Time and weather system
    gameTime: Date.now(),
    timeSpeed: 1,
    weather: 'sunny', // sunny, rainy, foggy, windy
    weatherTimer: 0,
    
    // Player progression
    click: { value: 1, xp: 0, level: 1, xpMax: 20, mult: 1 },
    prestige: { level: 0, points: 0, class: null, skills: {} },
    
    // Collections and inventory
    inventory: [],
    collections: { items: {}, achievements: {} },
    
    // Enhanced dealers with new properties
    dealers: [
      ["weed", 15000, 8, "🌿", 1.0, "street"],
      ["coke", 45000, 25, "🥤", 1.05, "street"], 
      ["shrooms", 120000, 65, "🍄", 1.1, "natural"],
      ["lsd", 300000, 160, "🌀", 1.15, "synthetic"],
      ["mdma", 750000, 400, "💖", 1.2, "synthetic"],
      ["molly", 1900000, 1000, "💊", 1.25, "synthetic"],
      ["meth", 4800000, 2500, "⚗️", 1.3, "lab"],
      ["heroin", 12000000, 6200, "🪡", 1.35, "import"],
      ["crack", 30000000, 15500, "🧊", 1.4, "street"],
      ["fentanyl", 75000000, 38000, "☠️", 1.45, "lab"],
      // New high-tier dealers
      ["synthetic_blend", 200000000, 95000, "🧪", 1.5, "lab"],
      ["digital_coin", 500000000, 240000, "💰", 1.55, "cyber"],
      ["alien_tech", 1200000000, 600000, "👽", 1.6, "exotic"],
      ["time_crystals", 3000000000, 1500000, "⏰", 1.65, "temporal"],
      ["dark_matter", 7500000000, 3800000, "🌑", 1.7, "cosmic"]
    ].map(([name, cost, rate, icon, bonus, category]) => ({
      name, icon, category,
      count: 0,
      baseCost: cost,
      baseRate: rate,
      bonus,
      valueMult: 1,
      speedMult: 1,
      nextCost: cost,
      minigameBonus: 1,
      contracts: []
    })),

    // New systems
    upgrades: [],
    mergedUpgrades: [],
    quests: [],
    contracts: [],
    events: [],
    npcs: {},
    news: { current: null, timer: 0, effects: {} },
    leaderboard: { score: 0, rank: 999999 },
    
    // Settings and meta
    ach: {},
    streak: { day: 0, last: 0 },
    sfx: false,
    musicVolume: 0.3,
    theme: 'theme-blue',
    autoClickEnabled: false,
    autoClickSpeed: 1,
    gemUpgrades: [],
    
    // Rebirth/meta with expanded system
    rebirthPerks: {
      clickMult: 0,
      passiveMult: 0, 
      gemBoost: 0,
      researchBoost: 0,
      weatherResistance: 0,
      prestigeBonus: 0
    }
  };

  // Enhanced utilities
  const el = (sel) => document.querySelector(sel);
  const els = (sel) => document.querySelectorAll(sel);

  const fmt = (n) => {
    if (!isFinite(n) || isNaN(n)) return "0";
    n = Math.max(0, n);
    const abs = Math.abs(n);
    if (abs < 1000) return Math.floor(n).toString();
    const units = ['k','m','b','t','q','Q','s','S','o','n','d','U','D','T','Qt','Qd','Sd','St','O','N'];
    let u = -1;
    let temp = abs;
    while (temp >= 1000 && u < units.length-1) { 
      temp /= 1000; 
      u++; 
    }
    if (u === -1) return Math.floor(n).toString();
    const formatted = (n / Math.pow(1000, u + 1));
    return formatted.toFixed(2).replace(/\.00$/, '') + units[u];
  };

  const nowDay = () => Math.floor(Date.now() / 86400000);
  const clamp = (v,min,max) => Math.max(min,Math.min(max,v));
  const rng = (min,max) => Math.random()*(max-min)+min;
  const chance = (pct) => Math.random() < pct;

  // Enhanced audio system with dynamic music
  const audio = (() => {
    let ctx;
    let currentTrack = 'ambient';
    let musicGain;
    
    const initAudio = () => {
      if (!ctx) {
        try {
          ctx = new (window.AudioContext || window.webkitAudioContext)();
          musicGain = ctx.createGain();
          musicGain.connect(ctx.destination);
          musicGain.gain.value = state.musicVolume;
        } catch (e) {
          console.warn('Audio not supported');
        }
      }
    };
    
    const playTone = (freq, duration = 100, type = 'triangle', volume = 0.02) => {
      if (!state.sfx || !ctx) return;
      try {
        const o = ctx.createOscillator();
        const g = ctx.createGain();
        o.type = type;
        o.frequency.value = freq;
        g.gain.value = volume;
        o.connect(g);
        g.connect(ctx.destination);
        o.start();
        setTimeout(() => o.stop(), duration);
      } catch {}
    };
    
    const playChord = (frequencies, duration = 200) => {
      frequencies.forEach((freq, i) => {
        setTimeout(() => playTone(freq, duration, 'sine', 0.015), i * 50);
      });
    };

    const switchTrack = (newTrack) => {
      if (currentTrack === newTrack) return;
      currentTrack = newTrack;
      // Smooth transition logic would go here
      console.log(`Music switched to: ${newTrack}`);
    };

    const updateMusicPhase = () => {
      const totalIncome = state.dealers.reduce((sum, d) => sum + dealerIncomePerSec(d), 0);
      if (totalIncome > 1000000) switchTrack('intense');
      else if (totalIncome > 100000) switchTrack('active');
      else if (state.events.length > 0) switchTrack('event');
      else switchTrack('ambient');
    };
    
    return {
      init: initAudio,
      click: () => playTone(880, 60),
      purchase: () => playChord([440, 550, 660], 150),
      levelUp: () => playChord([523, 659, 784, 1047], 300),
      achievement: () => playChord([392, 494, 587, 698, 831], 400),
      gem: () => playTone(1200, 200, 'sine', 0.03),
      bigMoney: () => playChord([220, 277, 330, 392], 250),
      error: () => playTone(200, 300, 'sawtooth', 0.01),
      rare: () => playChord([1046, 1318, 1567, 1975], 500),
      quest: () => playChord([659, 830, 987, 1244], 300),
      updatePhase: updateMusicPhase,
      setVolume: (vol) => { if (musicGain) musicGain.gain.value = vol; }
    };
  })();

  // Enhanced visual effects system
  const effects = (() => {
    const canvas = el('#confetti');
    const ctx = canvas.getContext('2d');
    let particles = [];
    const resize = () => { canvas.width = innerWidth; canvas.height = innerHeight; };
    addEventListener('resize', resize); resize();
    
    const spawnConfetti = (count=80, colors=['#4da3ff', '#89baff', '#2bd576', '#ffcc66']) => {
      for (let i=0;i<count;i++){
        particles.push({
          type: 'confetti',
          x: Math.random()*canvas.width,
          y: -10,
          r: rng(2,4),
          vx: rng(-2,2),
          vy: rng(2,6),
          a: Math.random()*Math.PI*2,
          va: rng(-.3,.3),
          color: colors[Math.floor(Math.random()*colors.length)],
          life: 1,
          decay: 0.01
        });
      }
      startLoop();
    };
    
    const spawnMoneyBurst = (x, y, amount) => {
      const count = Math.min(20, Math.max(5, Math.log10(amount)));
      for (let i=0;i<count;i++){
        particles.push({
          type: 'money',
          x: x + rng(-20, 20),
          y: y + rng(-20, 20),
          vx: rng(-3, 3),
          vy: rng(-4, -1),
          life: 1,
          decay: 0.02,
          symbol: ['💰', '$', '💵', '💸'][Math.floor(Math.random()*4)]
        });
      }
      startLoop();
    };

    const spawnRareDrop = (x, y, item) => {
      for (let i=0;i<30;i++){
        particles.push({
          type: 'rare',
          x: x + rng(-40, 40),
          y: y + rng(-40, 40),
          vx: rng(-4, 4),
          vy: rng(-5, -2),
          life: 1.5,
          decay: 0.015,
          item: item,
          color: '#FFD700'
        });
      }
      startLoop();
    };
    
    let raf;
    let isLooping = false;
    
    const loop = () => {
      if (!isLooping) return;
      
      ctx.clearRect(0,0,canvas.width,canvas.height);
      
      // Update and draw particles
      for (let i = particles.length - 1; i >= 0; i--) {
        const p = particles[i];
        p.x += p.vx;
        p.y += p.vy;
        p.life -= p.decay;
        
        // Remove dead or off-screen particles
        if (p.life <= 0 || p.y > canvas.height + 50 || p.x < -50 || p.x > canvas.width + 50) {
          particles.splice(i, 1);
          continue;
        }
        
        if (p.type === 'confetti') {
          p.a += p.va;
          p.vy *= 0.995;
          ctx.save();
          ctx.translate(p.x, p.y);
          ctx.rotate(p.a);
          ctx.globalAlpha = Math.max(0, p.life);
          ctx.fillStyle = p.color;
          ctx.fillRect(-p.r, -p.r, p.r*2, p.r*2);
          ctx.restore();
        } else if (p.type === 'money') {
          ctx.save();
          ctx.globalAlpha = Math.max(0, p.life);
          ctx.font = '16px serif';
          ctx.fillText(p.symbol, p.x, p.y);
          ctx.restore();
          p.vy += 0.1;
        } else if (p.type === 'rare') {
          ctx.save();
          ctx.globalAlpha = Math.max(0, p.life);
          ctx.font = '20px serif';
          ctx.fillStyle = p.color;
          ctx.strokeStyle = '#000';
          ctx.lineWidth = 2;
          ctx.strokeText(p.item || '💎', p.x, p.y);
          ctx.fillText(p.item || '💎', p.x, p.y);
          ctx.restore();
          p.vy += 0.05;
        }
      }
      
      // Continue loop if particles exist
      if (particles.length > 0) {
        raf = requestAnimationFrame(loop);
      } else {
        isLooping = false;
      }
    };
    
    const startLoop = () => {
      if (!isLooping && particles.length > 0) {
        isLooping = true;
        raf = requestAnimationFrame(loop);
      }
    };
    
    return { 
      confetti: spawnConfetti, 
      moneyBurst: spawnMoneyBurst,
      rareDrop: spawnRareDrop
    };
  })();

  // Weather System
  const weather = (() => {
    const types = [
      { name: 'sunny', icon: '☀️', multiplier: 1.0, desc: 'Normal conditions' },
      { name: 'rainy', icon: '🌧️', multiplier: 0.8, desc: 'Reduced street activity' },
      { name: 'foggy', icon: '🌫️', multiplier: 1.2, desc: 'Perfect cover' },
      { name: 'windy', icon: '💨', multiplier: 1.1, desc: 'Fast deliveries' },
      { name: 'storm', icon: '⛈️', multiplier: 0.6, desc: 'Dangerous conditions' },
      { name: 'heatwave', icon: '🔥', multiplier: 1.3, desc: 'High demand' }
    ];
    
    const change = () => {
      const oldWeather = state.weather;
      state.weather = types[Math.floor(Math.random() * types.length)].name;
      state.weatherTimer = rng(300, 900); // 5-15 minutes
      
      if (oldWeather !== state.weather) {
        showNotification(`Weather changed to ${getWeatherIcon()} ${state.weather}`, getWeatherDesc());
        audio.updatePhase();
      }
    };
    
    const getMultiplier = () => {
      const base = types.find(t => t.name === state.weather)?.multiplier || 1.0;
      const resistance = 1 - (state.rebirthPerks.weatherResistance * 0.1);
      return 1 + (base - 1) * resistance;
    };
    
    const getWeatherIcon = () => types.find(t => t.name === state.weather)?.icon || '☀️';
    const getWeatherDesc = () => types.find(t => t.name === state.weather)?.desc || 'Normal conditions';
    
    return { change, getMultiplier, getWeatherIcon, getWeatherDesc };
  })();

  // News Events System
  const news = (() => {
    const events = [
      { 
        text: "Police crackdown in downtown area", 
        effects: { street: 0.7, lab: 1.1 }, 
        duration: 600,
        icon: "🚔"
      },
      { 
        text: "New synthetic drug hits the market", 
        effects: { synthetic: 1.5, natural: 0.9 }, 
        duration: 900,
        icon: "🧪"
      },
      { 
        text: "Celebrity overdose increases demand", 
        effects: { all: 1.3 }, 
        duration: 300,
        icon: "📺"
      },
      { 
        text: "Border security tightened", 
        effects: { import: 0.6, street: 1.2 }, 
        duration: 1200,
        icon: "🛂"
      },
      { 
        text: "Crypto market surge", 
        effects: { cyber: 2.0 }, 
        duration: 450,
        icon: "💹"
      },
      { 
        text: "Music festival announced", 
        effects: { synthetic: 1.4, natural: 1.3 }, 
        duration: 720,
        icon: "🎵"
      }
    ];
    
    const trigger = () => {
      if (state.news.current) return;
      
      const event = events[Math.floor(Math.random() * events.length)];
      state.news.current = event;
      state.news.timer = event.duration;
      state.news.effects = event.effects;
      
      showNotification(`${event.icon} Breaking News`, event.text);
      audio.updatePhase();
    };
    
    const getMultiplier = (dealerCategory) => {
      if (!state.news.effects) return 1;
      return state.news.effects[dealerCategory] || state.news.effects.all || 1;
    };
    
    const update = (dt) => {
      if (state.news.timer > 0) {
        state.news.timer -= dt;
        if (state.news.timer <= 0) {
          state.news.current = null;
          state.news.effects = {};
          showNotification("📰 News Update", "Market conditions return to normal");
        }
      } else if (chance(0.0005)) { // Small chance each frame
        trigger();
      }
    };
    
    return { trigger, getMultiplier, update };
  })();

  // NPC System
  const npcs = (() => {
    const characters = {
      dealer_contact: {
        name: "Snake",
        icon: "🐍",
        relationship: 0,
        lastInteraction: 0,
        dialogues: [
          { text: "You looking to expand your operation?", options: ["Tell me more", "Not interested"], effects: [{ reputation: 5 }, { reputation: -2 }] },
          { text: "I got some premium stuff, but it ain't cheap.", options: ["Buy intel (500 research)", "Pass"], effects: [{ research: -500, gems: 3 }, {}] },
          { text: "Word on the street is the cops are planning something big.", options: ["Thanks for the tip", "I can handle myself"], effects: [{ reputation: 3 }, { reputation: 1 }] }
        ]
      },
      scientist: {
        name: "Dr. Chen",
        icon: "👩‍🔬",
        relationship: 0,
        lastInteraction: 0,
        dialogues: [
          { text: "My research could revolutionize your lab operations.", options: ["Invest 1M", "Maybe later"], effects: [{ money: -1000000, research: 100 }, {}] },
          { text: "I've discovered a new synthesis method.", options: ["Learn technique (50 research)", "Not now"], effects: [{ research: -50, valueMult: 1.1 }, {}] },
          { text: "The authorities are getting suspicious of my work.", options: ["Offer protection", "Good luck"], effects: [{ reputation: 10, money: -500000 }, { reputation: -5 }] }
        ]
      },
      informant: {
        name: "Whisper",
        icon: "👤",
        relationship: 0,
        lastInteraction: 0,
        dialogues: [
          { text: "I know where the next police raid will be.", options: ["Pay for info (1000 gems)", "I'll take my chances"], effects: [{ gems: -1000, weatherResistance: 1 }, {}] },
          { text: "There's a new player in town, causing trouble.", options: ["Deal with them", "Let them be"], effects: [{ reputation: 15 }, { reputation: -3 }] }
        ]
      }
    };
    
    const interact = (npcId) => {
      const npc = characters[npcId];
      if (!npc) return;
      
      const timeSince = Date.now() - npc.lastInteraction;
      if (timeSince < 300000) { // 5 minute cooldown
        showNotification("💬 NPC Busy", `${npc.name} is not available right now`);
        return;
      }
      
      const dialogue = npc.dialogues[Math.floor(Math.random() * npc.dialogues.length)];
      showNPCDialog(npc, dialogue);
    };
    
    const processChoice = (npc, choice, effects) => {
      npc.lastInteraction = Date.now();
      
      effects.forEach(effect => {
        Object.keys(effect).forEach(key => {
          if (key === 'reputation') {
            state.reputation += effect[key];
            npc.relationship += effect[key];
          } else if (key === 'valueMult') {
            state.dealers.forEach(d => d.valueMult *= effect[key]);
          } else if (state.hasOwnProperty(key)) {
            state[key] += effect[key];
          } else if (state.rebirthPerks.hasOwnProperty(key)) {
            state.rebirthPerks[key] += effect[key];
          }
        });
      });
      
      updateTopbar();
      save();
    };
    
    return { characters, interact, processChoice };
  })();

  // Quest System
  const quests = (() => {
    const templates = [
      {
        id: 'dealer_milestone',
        name: 'Expand Operations',
        desc: 'Own 50 dealers of any type',
        target: 50,
        reward: { money: 10000000, research: 25 },
        check: () => state.dealers.reduce((sum, d) => sum + d.count, 0)
      },
      {
        id: 'money_goal',
        name: 'Stack Paper',
        desc: 'Accumulate $100M in cash',
        target: 100000000,
        reward: { gems: 50, reputation: 20 },
        check: () => state.money
      },
      {
        id: 'prestige_goal',
        name: 'Ascend Higher',
        desc: 'Reach prestige level 5',
        target: 5,
        reward: { rebirthCoins: 10, research: 100 },
        check: () => state.prestige.level
      },
      {
        id: 'weather_survivor',
        name: 'Weather the Storm',
        desc: 'Survive 10 storm weather events',
        target: 10,
        reward: { weatherResistance: 2, gems: 30 },
        check: () => state.collections.achievements.storms_survived || 0
      }
    ];
    
    const getProgress = (questId) => {
      const template = templates.find(t => t.id === questId);
      return template ? template.check() : 0;
    };
    
    const generate = () => {
      const available = templates.filter(t => !state.quests.find(q => q.id === t.id));
      if (available.length === 0) return;
      
      const template = available[Math.floor(Math.random() * available.length)];
      const quest = {
        ...template,
        deadline: Date.now() + 3600000, // 1 hour
        progress: getProgress(template.id)
      };
      
      state.quests.push(quest);
      showNotification("📋 New Quest", `${quest.name}: ${quest.desc}`);
    };
    
    const update = () => {
      for (let i = state.quests.length - 1; i >= 0; i--) {
        const quest = state.quests[i];
        const currentProgress = getProgress(quest.id);
        quest.progress = currentProgress;
        
        if (currentProgress >= quest.target) {
          // Quest completed
          Object.keys(quest.reward).forEach(key => {
            if (state.hasOwnProperty(key)) {
              state[key] += quest.reward[key];
            } else if (state.rebirthPerks.hasOwnProperty(key)) {
              state.rebirthPerks[key] += quest.reward[key];
            }
          });
          
          showNotification("✅ Quest Complete", `${quest.name} completed!`);
          audio.quest();
          effects.confetti(60, ['#00FF00', '#FFD700']);
          state.quests.splice(i, 1);
        } else if (Date.now() > quest.deadline) {
          // Quest expired
          showNotification("❌ Quest Failed", `${quest.name} expired`);
          state.quests.splice(i, 1);
        }
      }
      
      // Generate new quests occasionally
      if (state.quests.length < 3 && chance(0.001)) {
        generate();
      }
    };
    
    return { generate, update };
  })();

  // Prestige System with Classes
  const prestige = (() => {
    const classes = {
      kingpin: {
        name: "Kingpin",
        icon: "👑", 
        desc: "Master of empire building",
        skills: {
          empire_builder: { name: "Empire Builder", desc: "+10% dealer income per level", max: 10 },
          money_magnet: { name: "Money Magnet", desc: "+15% click value per level", max: 8 },
          bulk_discount: { name: "Bulk Discount", desc: "-5% dealer costs per level", max: 5 }
        }
      },
      chemist: {
        name: "Chemist", 
        icon: "⚗️",
        desc: "Laboratory operation specialist",
        skills: {
          synthesis: { name: "Advanced Synthesis", desc: "+20% lab dealer income per level", max: 8 },
          research_boost: { name: "Research Boost", desc: "+25% research gain per level", max: 6 },
          quality_control: { name: "Quality Control", desc: "+10% all dealer value per level", max: 7 }
        }
      },
      networker: {
        name: "Networker",
        icon: "🤝",
        desc: "Connection and reputation master", 
        skills: {
          street_cred: { name: "Street Cred", desc: "+5% income per reputation point", max: 10 },
          fast_deals: { name: "Fast Deals", desc: "+15% dealer speed per level", max: 8 },
          npc_relations: { name: "NPC Relations", desc: "Better dialogue options", max: 5 }
        }
      }
    };
    
    const canPrestige = () => {
      return state.rebirthCoins >= 5 && state.click.level >= 50;
    };
    
    const doPrestige = (selectedClass) => {
      if (!canPrestige()) return;
      
      state.prestige.level++;
      state.prestige.points += Math.floor(state.click.level / 10);
      state.prestige.class = selectedClass;
      
      // Reset some progress but keep prestige bonuses
      const keepPerks = { ...state.rebirthPerks };
      const keepPrestige = { ...state.prestige };
      const fresh = defaultState();
      Object.assign(state, fresh);
      state.rebirthPerks = keepPerks;
      state.prestige = keepPrestige;
      
      showNotification("🌟 Prestige!", `You are now a ${classes[selectedClass].name}!`);
      effects.confetti(200, ['#FFD700', '#FF6B6B', '#4ECDC4']);
      audio.achievement();
      
      refreshAll();
      save();
    };
    
    const spendSkillPoint = (classId, skillId) => {
      if (state.prestige.points <= 0) return false;
      if (state.prestige.class !== classId) return false;
      
      const skill = classes[classId].skills[skillId];
      const currentLevel = state.prestige.skills[skillId] || 0;
      
      if (currentLevel >= skill.max) return false;
      
      state.prestige.points--;
      state.prestige.skills[skillId] = currentLevel + 1;
      
      updatePrestigeBonuses();
      return true;
    };
    
    const updatePrestigeBonuses = () => {
      // Apply prestige skill bonuses to game state
      const skills = state.prestige.skills;
      const classId = state.prestige.class;
      
      if (classId === 'kingpin') {
        if (skills.empire_builder) {
          state.dealers.forEach(d => d.bonus *= (1 + skills.empire_builder * 0.1));
        }
      } else if (classId === 'chemist') {
        if (skills.synthesis) {
          state.dealers.filter(d => d.category === 'lab').forEach(d => d.bonus *= (1 + skills.synthesis * 0.2));
        }
      } else if (classId === 'networker') {
        if (skills.street_cred) {
          const bonus = 1 + (state.reputation * skills.street_cred * 0.05 / 100);
          state.dealers.forEach(d => d.valueMult *= bonus);
        }
      }
    };
    
    return { classes, canPrestige, doPrestige, spendSkillPoint, updatePrestigeBonuses };
  })();

  // Upgrade Lab System
  const upgradeLab = (() => {
    const mergeUpgrade = (upgrade1, upgrade2) => {
      if (upgrade1.type !== upgrade2.type) return null;
      
      const merged = {
        id: `merged_${upgrade1.id}_${upgrade2.id}`,
        name: `${upgrade1.name} + ${upgrade2.name}`,
        type: upgrade1.type,
        value: upgrade1.value + upgrade2.value,
        cost: (upgrade1.cost + upgrade2.cost) * 1.5,
        tier: Math.max(upgrade1.tier || 1, upgrade2.tier || 1) + 1
      };
      
      return merged;
    };
    
    const performMerge = (index1, index2) => {
      const upgrade1 = state.upgrades[index1];
      const upgrade2 = state.upgrades[index2];
      
      const merged = mergeUpgrade(upgrade1, upgrade2);
      if (!merged) return false;
      
      if (state.research < merged.cost) return false;
      
      state.research -= merged.cost;
      state.mergedUpgrades.push(merged);
      
      // Remove original upgrades
      state.upgrades.splice(Math.max(index1, index2), 1);
      state.upgrades.splice(Math.min(index1, index2), 1);
      
      showNotification("🔬 Upgrade Merged", `Created ${merged.name}!`);
      return true;
    };
    
    return { mergeUpgrade, performMerge };
  })();

  // Auto-click system with hold functionality
  const autoClick = (() => {
    let isHolding = false;
    let holdInterval = null;
    let holdTimeout = null;
    
    const startHold = () => {
      if (isHolding) return;
      isHolding = true;
      
      // Start auto-clicking after 500ms hold
      holdTimeout = setTimeout(() => {
        if (isHolding) {
          const speed = 100 / state.autoClickSpeed; // ms between clicks
          holdInterval = setInterval(() => {
            if (isHolding) {
              onSell();
              // Add smooth animation
              const btn = el('#sellBtn');
              btn.style.transform = 'scale(0.95)';
              setTimeout(() => btn.style.transform = '', 50);
            }
          }, speed);
        }
      }, 500);
    };
    
    const stopHold = () => {
      isHolding = false;
      if (holdTimeout) {
        clearTimeout(holdTimeout);
        holdTimeout = null;
      }
      if (holdInterval) {
        clearInterval(holdInterval);
        holdInterval = null;
      }
    };
    
    return { startHold, stopHold };
  })();

  // Inventory and Collections
  const inventory = (() => {
    const rarityColors = {
      common: '#808080',
      uncommon: '#00FF00', 
      rare: '#0080FF',
      epic: '#8000FF',
      legendary: '#FFD700',
      mythic: '#FF0080'
    };
    
    const itemTemplates = [
      { name: "Lucky Coin", icon: "🪙", rarity: "uncommon", effect: { clickMult: 1.1 }, dropChance: 0.01 },
      { name: "Golden Scale", icon: "⚖️", rarity: "rare", effect: { dealerDiscount: 0.05 }, dropChance: 0.005 },
      { name: "Crystal Shard", icon: "💎", rarity: "epic", effect: { gemBoost: 2 }, dropChance: 0.002 },
      { name: "Time Dilation Device", icon: "⌛", rarity: "legendary", effect: { timeSpeed: 1.5 }, dropChance: 0.001 },
      { name: "Reality Anchor", icon: "⚓", rarity: "mythic", effect: { prestigeBonus: 10 }, dropChance: 0.0005 }
    ];
    
    const dropItem = () => {
      const roll = Math.random();
      for (const template of itemTemplates) {
        if (roll < template.dropChance) {
          const item = { 
            ...template, 
            id: Date.now() + Math.random(),
            obtained: Date.now()
          };
          
          state.inventory.push(item);
          state.collections.items[item.name] = (state.collections.items[item.name] || 0) + 1;
          
          const btn = el('#sellBtn');
          const rect = btn.getBoundingClientRect();
          effects.rareDrop(rect.left + rect.width/2, rect.top + rect.height/2, item.icon);
          
          showNotification("🎁 Rare Drop!", `Found ${item.icon} ${item.name}!`);
          audio.rare();
          
          return item;
        }
      }
      return null;
    };
    
    return { dropItem, rarityColors, itemTemplates };
  })();

  // Mini-games for dealers
  const minigames = (() => {
    const games = {
      timing: {
        name: "Perfect Timing",
        desc: "Click when the bar is in the green zone",
        play: (dealer) => {
          return new Promise((resolve) => {
            showModal(`${dealer.icon} ${dealer.name} - Perfect Timing`, (body) => {
              body.innerHTML = `
                <div class="minigame-container">
                  <div class="timing-bar">
                    <div class="timing-indicator"></div>
                    <div class="timing-target"></div>
                  </div>
                  <button id="timingClick" class="primary">CLICK!</button>
                  <p>Click when the indicator is in the green zone!</p>
                </div>
              `;
              
              // Simple timing game logic
              let position = 0;
              let direction = 1;
              const indicator = body.querySelector('.timing-indicator');
              const target = body.querySelector('.timing-target');
              
              const animate = () => {
                position += direction * 2;
                if (position >= 100 || position <= 0) direction *= -1;
                indicator.style.left = position + '%';
                
                if (gameActive) requestAnimationFrame(animate);
              };
              
              let gameActive = true;
              animate();
              
              body.querySelector('#timingClick').addEventListener('click', () => {
                gameActive = false;
                const success = position >= 40 && position <= 60; // Green zone
                const multiplier = success ? rng(1.5, 2.5) : rng(0.8, 1.2);
                
                dealer.minigameBonus = multiplier;
                setTimeout(() => dealer.minigameBonus = 1, 30000); // 30 second bonus
                
                el('#modal').classList.add('hidden');
                resolve(multiplier);
              });
            });
          });
        }
      },
      
      memory: {
        name: "Sequence Memory", 
        desc: "Remember the pattern of flashing buttons",
        play: (dealer) => {
          return new Promise((resolve) => {
            showModal(`${dealer.icon} ${dealer.name} - Memory Game`, (body) => {
              const sequence = [];
              const playerSequence = [];
              let showing = false;
              
              body.innerHTML = `
                <div class="minigame-container">
                  <div class="memory-grid">
                    <button class="memory-btn" data-id="0"></button>
                    <button class="memory-btn" data-id="1"></button>
                    <button class="memory-btn" data-id="2"></button>
                    <button class="memory-btn" data-id="3"></button>
                  </div>
                  <p id="memoryStatus">Watch the sequence...</p>
                </div>
              `;
              
              // Generate random sequence
              for (let i = 0; i < 4; i++) {
                sequence.push(Math.floor(Math.random() * 4));
              }
              
              // Show sequence
              const showSequence = async () => {
                showing = true;
                for (let i = 0; i < sequence.length; i++) {
                  await new Promise(resolve => {
                    setTimeout(() => {
                      const btn = body.querySelector(`[data-id="${sequence[i]}"]`);
                      btn.style.backgroundColor = '#4da3ff';
                      setTimeout(() => {
                        btn.style.backgroundColor = '';
                        resolve();
                      }, 400);
                    }, 600);
                  });
                }
                showing = false;
                body.querySelector('#memoryStatus').textContent = 'Now repeat the sequence!';
              };
              
              // Handle player input
              body.querySelectorAll('.memory-btn').forEach(btn => {
                btn.addEventListener('click', () => {
                  if (showing) return;
                  
                  const id = parseInt(btn.dataset.id);
                  playerSequence.push(id);
                  
                  if (playerSequence.length === sequence.length) {
                    const correct = playerSequence.every((val, i) => val === sequence[i]);
                    const multiplier = correct ? rng(2.0, 3.0) : rng(0.5, 1.0);
                    
                    dealer.minigameBonus = multiplier;
                    setTimeout(() => dealer.minigameBonus = 1, 45000);
                    
                    el('#modal').classList.add('hidden');
                    resolve(multiplier);
                  }
                });
              });
              
              showSequence();
            });
          });
        }
      }
    };
    
    const playGame = async (dealer) => {
      const gameKeys = Object.keys(games);
      const game = games[gameKeys[Math.floor(Math.random() * gameKeys.length)]];
      const result = await game.play(dealer);
      
      const message = result > 1.5 ? "Perfect! Bonus activated!" : result > 1 ? "Good job!" : "Better luck next time";
      showNotification("🎮 Minigame Complete", message);
      
      return result;
    };
    
    return { games, playGame };
  })();

  // Daily Spin System
  const dailySpin = (() => {
    const prizes = [
      // Common prizes (60% total chance)
      { name: "Small Cash", icon: "💵", value: 10000, weight: 25, type: "money", rarity: "common" },
      { name: "Pocket Change", icon: "🪙", value: 5000, weight: 20, type: "money", rarity: "common" },
      { name: "Basic XP", icon: "⭐", value: 50, weight: 15, type: "xp", rarity: "common" },
      
      // Uncommon prizes (25% total chance)
      { name: "Medium Cash", icon: "💰", value: 100000, weight: 12, type: "money", rarity: "uncommon" },
      { name: "Gem Cache", icon: "💎", value: 5, weight: 8, type: "gems", rarity: "uncommon" },
      { name: "Research Notes", icon: "🔬", value: 25, weight: 5, type: "research", rarity: "uncommon" },
      
      // Rare prizes (12% total chance)
      { name: "Big Money", icon: "💸", value: 1000000, weight: 6, type: "money", rarity: "rare" },
      { name: "Gem Stash", icon: "💍", value: 25, weight: 4, type: "gems", rarity: "rare" },
      { name: "Reputation Boost", icon: "⭐", value: 50, weight: 2, type: "reputation", rarity: "rare" },
      
      // Epic prizes (2.5% total chance)
      { name: "Jackpot", icon: "🎰", value: 10000000, weight: 1.5, type: "money", rarity: "epic" },
      { name: "Gem Vault", icon: "💎", value: 100, weight: 0.8, type: "gems", rarity: "epic" },
      { name: "Research Breakthrough", icon: "🧪", value: 200, weight: 0.2, type: "research", rarity: "epic" },
      
      // Legendary prizes (0.4% total chance)
      { name: "Mega Jackpot", icon: "🏆", value: 100000000, weight: 0.3, type: "money", rarity: "legendary" },
      { name: "Click Multiplier", icon: "⚡", value: 2, weight: 0.08, type: "clickMult", rarity: "legendary" },
      { name: "Passive Boost", icon: "🚀", value: 1.5, weight: 0.02, type: "passiveBoost", rarity: "legendary" },
      
      // Mythic prizes (0.1% total chance)
      { name: "Ultimate Prize", icon: "🌟", value: 1000000000, weight: 0.05, type: "money", rarity: "mythic" },
      { name: "Rebirth Coins", icon: "♻️", value: 5, weight: 0.03, type: "rebirthCoins", rarity: "mythic" },
      { name: "Time Skip", icon: "⏰", value: 3600, weight: 0.02, type: "timeSkip", rarity: "mythic" }
    ];
    
    const getTotalWeight = () => prizes.reduce((sum, prize) => sum + prize.weight, 0);
    
    const selectPrize = () => {
      const totalWeight = getTotalWeight();
      let random = Math.random() * totalWeight;
      
      for (const prize of prizes) {
        random -= prize.weight;
        if (random <= 0) {
          return prize;
        }
      }
      
      return prizes[0]; // Fallback
    };
    
    const canSpin = () => {
      const today = nowDay();
      return state.streak.last !== today;
    };
    
    const populatePrizeDisplay = () => {
      const prizeList = el('#prizeList');
      if (!prizeList) return;
      
      prizeList.innerHTML = '';
      
      // Show a selection of prizes (mix of rarities)
      const displayPrizes = [
        ...prizes.filter(p => p.rarity === 'common').slice(0, 2),
        ...prizes.filter(p => p.rarity === 'uncommon').slice(0, 2),
        ...prizes.filter(p => p.rarity === 'rare').slice(0, 2),
        ...prizes.filter(p => p.rarity === 'epic').slice(0, 1),
        ...prizes.filter(p => p.rarity === 'legendary').slice(0, 1),
        ...prizes.filter(p => p.rarity === 'mythic').slice(0, 1)
      ];
      
      displayPrizes.forEach(prize => {
        const prizeItem = document.createElement('div');
        prizeItem.className = `prize-item ${prize.rarity}`;
        prizeItem.innerHTML = `${prize.icon} ${prize.name}`;
        prizeList.appendChild(prizeItem);
      });
    };
    
    const animateSpin = async (wonPrize) => {
      const wheel = el('#wheel');
      const prizeList = el('#prizeList');
      
      // Start animations
      wheel.classList.add('spinning');
      prizeList.classList.add('spinning');
      
      // Spin for 2 seconds
      await new Promise(resolve => setTimeout(resolve, 2000));
      
      // Stop animations
      wheel.classList.remove('spinning');
      prizeList.classList.remove('spinning');
      
      // Highlight winner and show confetti
      const prizeItems = prizeList.querySelectorAll('.prize-item');
      prizeItems.forEach(item => {
        if (item.textContent.includes(wonPrize.name)) {
          item.classList.add('winner');
          
          // Confetti burst from the winner
          const rect = item.getBoundingClientRect();
          effects.confetti(150, ['#FFD700', '#FF6B6B', '#4ECDC4', '#95E1D3']);
          
          // Additional confetti burst from center
          setTimeout(() => {
            effects.confetti(100, ['#00FF00', '#FFD700']);
          }, 500);
        }
      });
      
      // Clear winner highlight after 3 seconds
      setTimeout(() => {
        prizeItems.forEach(item => item.classList.remove('winner'));
      }, 3000);
    };
    
    const spin = async () => {
      if (!canSpin()) return false;
      
      const prize = selectPrize();
      const today = nowDay();
      
      // Disable spin button during animation
      const spinBtn = el('#spinBtn');
      if (spinBtn) spinBtn.disabled = true;
      
      // Start spin animation
      await animateSpin(prize);
      
      // Update streak
      if (state.streak.last === today - 1) {
        state.streak.day++;
      } else {
        state.streak.day = 1;
      }
      state.streak.last = today;
      
      // Award prize
      switch (prize.type) {
        case "money":
          state.money += prize.value;
          break;
        case "gems":
          state.gems += prize.value;
          break;
        case "research":
          state.research += prize.value;
          break;
        case "reputation":
          state.reputation += prize.value;
          break;
        case "xp":
          state.click.xp += prize.value;
          break;
        case "rebirthCoins":
          state.rebirthCoins += prize.value;
          break;
        case "clickMult":
          state.click.mult *= prize.value;
          break;
        case "passiveBoost":
          state.dealers.forEach(d => d.valueMult *= prize.value);
          break;
        case "timeSkip":
          // Skip time forward
          const timeGain = prize.value * 1000; // Convert to milliseconds
          let totalIncome = 0;
          state.dealers.forEach(d => {
            totalIncome += dealerIncomePerSec(d) * (timeGain / 1000);
          });
          state.money += totalIncome;
          break;
      }
      
      // Audio and notification
      audio.achievement();
      showNotification(`🎰 Daily Spin Winner!`, `${prize.icon} ${prize.name} - ${prize.value > 1000000 ? '$' + fmt(prize.value) : prize.value}!`);
      
      updateTopbar();
      updateDailySpin();
      save();
      
      return prize;
    };
    
    return { canSpin, spin, prizes, populatePrizeDisplay };
  })();
  
  function updateDailySpin() {
    const spinBtn = el('#spinBtn');
    const streakEl = el('#streak');
    const resultEl = el('#spinResult');
    
    if (streakEl) streakEl.textContent = state.streak.day;
    
    // Populate prize display
    dailySpin.populatePrizeDisplay();
    
    if (spinBtn) {
      const canSpin = dailySpin.canSpin();
      spinBtn.disabled = !canSpin;
      spinBtn.textContent = canSpin ? 'spin' : 'come back tomorrow';
      
      if (state.streak.day >= 7) {
        const streakLine = el('#streakLine');
        if (streakLine) streakLine.classList.add('streak-fire');
      }
    }
    
    if (resultEl && !dailySpin.canSpin()) {
      resultEl.textContent = '🎉 Prize claimed for today!';
      resultEl.style.color = 'var(--good)';
    } else if (resultEl) {
      resultEl.textContent = '';
    }
  }

  // Enhanced save/load with new data
  const saveKey = 'idleclicker.save.v2';
  function save(){
    try {
      const saveData = JSON.stringify(state);
      if (window.localStorage) {
        window.localStorage.setItem(saveKey, saveData);
      }
    } catch (e) {
      console.warn('Could not save game:', e);
    }
  }

  function load(){
    try {
      if (!window.localStorage) return;
      const raw = window.localStorage.getItem(saveKey);
      if (!raw) return;
      const s = JSON.parse(raw);
      
      // Merge with default state to handle new fields
      const defaultData = defaultState();
      Object.keys(defaultData).forEach(key => {
        if (s[key] === undefined) {
          s[key] = defaultData[key];
        }
      });
      
      Object.assign(state, s);
      
      // Initialize NPCs if not present
      if (!state.npcs || Object.keys(state.npcs).length === 0) {
        state.npcs = {};
      }
      
    } catch (e) {
      console.warn('Could not load save:', e);
    }
  }

  // Notification system
  function showNotification(title, message, duration = 4000) {
    const notification = document.createElement('div');
    notification.className = 'game-notification';
    notification.innerHTML = `
      <div style="font-weight: 700; margin-bottom: 4px;">${title}</div>
      <div style="font-size: 14px; opacity: 0.9;">${message}</div>
    `;
    
    notification.style.cssText = `
      position: fixed;
      top: 20px;
      right: 20px;
      background: linear-gradient(135deg, var(--card), var(--outline));
      color: var(--text);
      padding: 12px 16px;
      border-radius: var(--radius-sm);
      box-shadow: var(--shadow);
      border: 1px solid var(--accent);
      transform: translateX(120%);
      transition: transform 0.4s cubic-bezier(0.68, -0.55, 0.265, 1.55);
      z-index: 30;
      max-width: 300px;
      font-size: 13px;
    `;
    
    document.body.appendChild(notification);
    
    setTimeout(() => notification.style.transform = 'translateX(0)', 100);
    setTimeout(() => {
      notification.style.transform = 'translateX(120%)';
      setTimeout(() => notification.remove(), 400);
    }, duration);
  }

  // NPC Dialog system
  function showNPCDialog(npc, dialogue) {
    showModal(`${npc.icon} ${npc.name}`, (body) => {
      body.innerHTML = `
        <div class="npc-dialog">
          <p style="font-style: italic; margin-bottom: 16px;">"${dialogue.text}"</p>
          <div class="dialog-options"></div>
          <div class="npc-stats">
            <small>Relationship: ${npc.relationship} | Reputation: ${state.reputation}</small>
          </div>
        </div>
      `;
      
      const optionsContainer = body.querySelector('.dialog-options');
      dialogue.options.forEach((option, index) => {
        const btn = document.createElement('button');
        btn.textContent = option;
        btn.className = 'primary';
        btn.style.width = '100%';
        btn.style.marginBottom = '8px';
        
        btn.addEventListener('click', () => {
          npcs.processChoice(npc, option, dialogue.effects[index]);
          el('#modal').classList.add('hidden');
        });
        
        optionsContainer.appendChild(btn);
      });
    });
  }

  // Enhanced UI functions
  function bindTabs(){
    els('#tabbar .tab').forEach(btn=>{
      btn.addEventListener('click', ()=>{
        els('#tabbar .tab').forEach(b=>b.classList.remove('active'));
        btn.classList.add('active');
        els('.view').forEach(v=>v.classList.remove('active'));
        el('#'+btn.dataset.to).classList.add('active');
        audio.updatePhase();
        save();
      });
    });
    els('.subtab').forEach(btn=>{
      btn.addEventListener('click', ()=>{
        const wrap = btn.closest('.view');
        wrap.querySelectorAll('.subtab').forEach(b=>b.classList.remove('active'));
        wrap.querySelectorAll('.subview').forEach(v=>v.classList.remove('active'));
        btn.classList.add('active');
        wrap.querySelector('#'+btn.dataset.subto).classList.add('active');
      });
    });
  }

  function bindThemeButtons(){
    els('.theme-chip').forEach(btn => {
      btn.addEventListener('click', () => {
        state.theme = btn.dataset.theme;
        document.body.className = state.theme;
        save();
      });
    });
  }

  function bindSettingsButtons(){
    // Sound effects toggle
    const sfxToggle = el('#sfxToggle');
    if (sfxToggle) {
      sfxToggle.checked = state.sfx;
      sfxToggle.addEventListener('change', () => {
        state.sfx = sfxToggle.checked;
        save();
      });
    }

    // Music volume
    const musicVolume = el('#musicVolume');
    if (musicVolume) {
      musicVolume.value = state.musicVolume;
      musicVolume.addEventListener('input', () => {
        state.musicVolume = parseFloat(musicVolume.value);
        audio.setVolume(state.musicVolume);
        save();
      });
    }

    // Auto-click settings
    const autoClickToggle = el('#autoClickToggle');
    if (autoClickToggle) {
      autoClickToggle.checked = state.autoClickEnabled;
      autoClickToggle.addEventListener('change', () => {
        state.autoClickEnabled = autoClickToggle.checked;
        save();
      });
    }

    

    // Modal close button
    const modalClose = el('#modalClose');
    if (modalClose) {
      modalClose.addEventListener('click', () => {
        el('#modal').classList.add('hidden');
      });
    }
  }

  function updateTopbar(){
    // Sanitize values
    ['money', 'gems', 'rebirthCoins', 'research', 'reputation'].forEach(key => {
      state[key] = Math.max(0, isFinite(state[key]) ? state[key] : 0);
    });
    
    el('#money').textContent = fmt(state.money);
    el('#gems').textContent = fmt(state.gems);
    el('#rebirthCoins').textContent = fmt(state.rebirthCoins);
    el('#level').textContent = state.click.level;
    el('#xp').textContent = Math.floor(state.click.xp);
    el('#xpMax').textContent = Math.floor(state.click.xpMax);
    
    // Update additional currencies
    const researchEl = el('#research');
    const reputationEl = el('#reputation');
    if (researchEl) researchEl.textContent = fmt(state.research);
    if (reputationEl) reputationEl.textContent = fmt(state.reputation);
    
    // Weather display
    const weatherEl = el('#weather');
    if (weatherEl) {
      weatherEl.textContent = `${weather.getWeatherIcon()} ${state.weather}`;
      weatherEl.title = weather.getWeatherDesc();
    }
    
    // News ticker
    const newsEl = el('#news');
    if (newsEl && state.news.current) {
      newsEl.textContent = state.news.current.text;
      newsEl.style.display = 'block';
    } else if (newsEl) {
      newsEl.style.display = 'none';
    }
    
    // Dynamic sell button text
    const sellBtn = el('#sellBtn');
    if (sellBtn && window.SELL_BUTTON_TEXTS && chance(0.01)) {
      const texts = window.SELL_BUTTON_TEXTS;
      sellBtn.textContent = texts[Math.floor(Math.random() * texts.length)];
    }
  }

  // Clicker upgrade system
  const clickerUpgrades = [
    { id: 'double_click', name: 'Double Click', desc: 'Click value x2', cost: 1000, multiplier: 2 },
    { id: 'lucky_finger', name: 'Lucky Finger', desc: 'Click value x3', cost: 25000, multiplier: 3 },
    { id: 'golden_touch', name: 'Golden Touch', desc: 'Click value x5', cost: 500000, multiplier: 5 },
    { id: 'money_magnet', name: 'Money Magnet', desc: 'Click value x10', cost: 10000000, multiplier: 10 },
    { id: 'click_storm', name: 'Click Storm', desc: 'Click value x25', cost: 500000000, multiplier: 25 },
    { id: 'infinite_wealth', name: 'Infinite Wealth', desc: 'Click value x100', cost: 50000000000, multiplier: 100 }
  ];

  // Gem upgrades system
  const gemUpgrades = [
    { id: 'auto_click_1', name: 'Auto Click Speed I', desc: 'Auto-click 2x faster', cost: 10, type: 'autoClickSpeed', value: 2 },
    { id: 'auto_click_2', name: 'Auto Click Speed II', desc: 'Auto-click 3x faster', cost: 50, type: 'autoClickSpeed', value: 3 },
    { id: 'auto_click_3', name: 'Auto Click Speed III', desc: 'Auto-click 5x faster', cost: 200, type: 'autoClickSpeed', value: 5 },
    { id: 'auto_click_4', name: 'Auto Click Speed IV', desc: 'Auto-click 10x faster', cost: 1000, type: 'autoClickSpeed', value: 10 },
    { id: 'gem_mult_1', name: 'Gem Multiplier I', desc: 'Gem drops 2x more often', cost: 25, type: 'gemMult', value: 2 },
    { id: 'gem_mult_2', name: 'Gem Multiplier II', desc: 'Gem drops 3x more often', cost: 100, type: 'gemMult', value: 3 },
    { id: 'weather_resist', name: 'Weather Resistance', desc: 'Reduce bad weather effects', cost: 75, type: 'weatherResist', value: 0.5 },
    { id: 'prestige_boost', name: 'Prestige Boost', desc: '+25% prestige point gain', cost: 500, type: 'prestigeGain', value: 1.25 }
  ];

  // Enhanced clicker functions
  function clickValue(){
    const base = state.click.value * state.click.mult;
    const perk = 1 + state.rebirthPerks.clickMult*0.05;
    const prestigeBonus = state.prestige.class === 'kingpin' && state.prestige.skills.money_magnet ? 
      1 + state.prestige.skills.money_magnet * 0.15 : 1;
    const weatherMult = weather.getMultiplier();
    
    return base * perk * prestigeBonus * weatherMult;
  }

  function updateClickerUpgrades(){
    const container = el('#clickerUpgrades');
    if (!container) return;
    
    container.innerHTML = '';
    
    clickerUpgrades.forEach(upgrade => {
      const owned = state.upgrades.includes(upgrade.id);
      const affordable = state.money >= upgrade.cost;
      
      if (owned) return; // Don't show already purchased upgrades
      
      const card = document.createElement('div');
      card.className = 'card';
      card.innerHTML = `
        <div class="row">
          <div>
            <div style="font-weight: 700;">${upgrade.name}</div>
            <div class="meta">${upgrade.desc}</div>
          </div>
          <div>
            <div class="badge ${affordable ? 'affordable' : ''}">$${fmt(upgrade.cost)}</div>
            <button class="ghost" ${!affordable ? 'disabled' : ''}>buy</button>
          </div>
        </div>
      `;
      
      const buyBtn = card.querySelector('button');
      buyBtn.addEventListener('click', (e) => {
        e.preventDefault();
        if (state.money < upgrade.cost) {
          shake(card);
          audio.error();
          return;
        }
        
        state.money -= upgrade.cost;
        state.click.mult *= upgrade.multiplier;
        state.upgrades.push(upgrade.id);
        
        audio.purchase();
        effects.confetti(50, ['#4da3ff', '#FFD700']);
        showNotification("⬆️ Upgrade Purchased", `${upgrade.name} activated!`);
        
        updateClickerUpgrades();
        updateTopbar();
        save();
      });
      
      container.appendChild(card);
    });
  }

  function updateGemUpgrades(){
    const container = el('#gemUpgrades');
    if (!container) return;
    
    container.innerHTML = '';
    
    gemUpgrades.forEach(upgrade => {
      const owned = state.gemUpgrades.includes(upgrade.id);
      const affordable = state.gems >= upgrade.cost;
      
      if (owned) return; // Don't show already purchased upgrades
      
      const card = document.createElement('div');
      card.className = 'card';
      card.style.padding = '12px';
      card.innerHTML = `
        <div style="text-align: center;">
          <div style="font-weight: 700; margin-bottom: 4px;">${upgrade.name}</div>
          <div class="meta" style="margin-bottom: 8px;">${upgrade.desc}</div>
          <div class="badge ${affordable ? 'affordable' : ''}" style="margin-bottom: 8px;">💎${upgrade.cost}</div>
          <button class="primary" style="width: 100%;" ${!affordable ? 'disabled' : ''}>buy</button>
        </div>
      `;
      
      const buyBtn = card.querySelector('button');
      buyBtn.addEventListener('click', (e) => {
        e.preventDefault();
        if (state.gems < upgrade.cost) {
          shake(card);
          audio.error();
          return;
        }
        
        state.gems -= upgrade.cost;
        state.gemUpgrades.push(upgrade.id);
        
        // Apply upgrade effect
        if (upgrade.type === 'autoClickSpeed') {
          state.autoClickSpeed = upgrade.value;
        }
        
        audio.gem();
        effects.confetti(30, ['#FFD700', '#4da3ff']);
        showNotification("💎 Gem Upgrade", `${upgrade.name} purchased!`);
        
        updateGemUpgrades();
        updateTopbar();
        save();
      });
      
      container.appendChild(card);
    });
    
    // Update gems display
    const gemsShop = el('#gemsShop');
    if (gemsShop) gemsShop.textContent = fmt(state.gems);
  }

  function onSell(){
    const gain = clickValue();
    if (!isFinite(gain) || isNaN(gain)) return;
    
    // Visual effects
    const btn = el('#sellBtn');
    const rect = btn.getBoundingClientRect();
    effects.moneyBurst(rect.left + rect.width/2, rect.top + rect.height/2, gain);
    
    state.money += gain;
    state.totalEarned += gain;
    state.click.xp += 1;
    
    // Level up system
    let leveledUp = false;
    while (state.click.xp >= state.click.xpMax){
      state.click.xp -= state.click.xpMax;
      state.click.level++;
      state.click.xpMax = Math.floor(state.click.xpMax * 1.25 + 5);
      const levelReward = state.click.level * 15;
      state.money += levelReward;
      leveledUp = true;
    }
    
    // Rare item drops
    if (chance(0.005)) { // 0.5% chance
      inventory.dropItem();
    }
    
    // Research gain
    if (chance(0.01)) {
      const researchGain = Math.floor(state.click.level / 10) + 1;
      state.research += researchGain;
      showNotification("🔬 Research", `+${researchGain} research points`);
    }
    
    if (leveledUp) {
      audio.levelUp();
      effects.confetti(80, ['#4da3ff', '#89baff', '#FFD700']);
    } else {
      audio.click();
    }
    
    if (gain >= 1000000) audio.bigMoney();
    
    updateTopbar();
    save();
  }

  // Enhanced dealer functions
  function dealerIncomePerSec(d){
    const base = d.count * d.baseRate * d.valueMult * d.bonus;
    const perk = 1 + state.rebirthPerks.passiveMult*0.05;
    const weatherMult = weather.getMultiplier();
    const newsMult = news.getMultiplier(d.category);
    const minigameMult = d.minigameBonus || 1;
    
    return base * perk * weatherMult * newsMult * minigameMult * d.speedMult;
  }

  function updateDealers(){
    const list = el('#dealersList');
    list.innerHTML = '';
    
    state.dealers.forEach(d => {
      const card = document.createElement('div'); 
      card.className = 'card';
      const rate = dealerIncomePerSec(d);
      const affordable = state.money >= d.nextCost;
      
      if (!isFinite(d.nextCost) || d.nextCost <= 0) {
        d.nextCost = Math.floor(d.baseCost * Math.pow(1.18, d.count));
      }
      
      card.innerHTML = `
        <div class="row">
          <div class="dealer-icon" style="font-size:22px">${d.icon}</div>
          <div>
            <div style="text-transform:lowercase;font-weight:700">${d.name}</div>
            <div class="meta">
              owned <b>${d.count}</b> · $/s <b>${fmt(rate)}</b><br>
              category: ${d.category} · bonus: x${d.minigameBonus.toFixed(2)}
            </div>
          </div>
          <div>
            <div class="badge ${affordable ? 'affordable' : ''}">$${fmt(d.nextCost)}</div>
          </div>
        </div>
        <div class="grid-2" style="margin-top:10px">
          <button data-buy ${!affordable ? 'disabled' : ''}>buy</button>
          <button data-minigame ${d.count === 0 ? 'disabled' : ''}>minigame</button>
        </div>
      `;
      
      const buyBtn = card.querySelector('[data-buy]');
      const minigameBtn = card.querySelector('[data-minigame]');
      
      buyBtn.addEventListener('click', ()=>{
        if (state.money < d.nextCost) { 
          shake(card); 
          audio.error();
          return; 
        }
        
        state.money -= d.nextCost;
        d.count++;
        d.nextCost = Math.floor(d.baseCost * Math.pow(1.18, d.count));
        
        audio.purchase();
        updateDealers();
        updateTopbar();
        save();
      });
      
      minigameBtn.addEventListener('click', async ()=>{
        if (d.count === 0) return;
        minigameBtn.disabled = true;
        await minigames.playGame(d);
        setTimeout(() => minigameBtn.disabled = false, 60000); // 1 minute cooldown
        updateDealers();
      });
      
      list.appendChild(card);
    });
  }

  // Enhanced modal system
  function showModal(title, build){
    el('#modalTitle').textContent = title;
    const b = el('#modalBody'); 
    b.innerHTML='';
    build(b);
    el('#modal').classList.remove('hidden');
  }

  function shake(node){
    node.animate([
      {transform:'translateX(0)'}, 
      {transform:'translateX(-4px)'}, 
      {transform:'translateX(4px)'}, 
      {transform:'translateX(0)'}
    ], {duration:180});
  }

  // Main game loop with all systems
  let last = performance.now();
  function tick(t){
    const dt = (t - last) / 1000; 
    last = t;

    // Update time-based systems
    state.gameTime += dt * 1000 * state.timeSpeed;
    state.weatherTimer -= dt;
    if (state.weatherTimer <= 0) weather.change();
    
    // Update game systems
    news.update(dt);
    quests.update();
    
    // Passive income with all multipliers
    let perSec = 0;
    for (const d of state.dealers) {
      perSec += dealerIncomePerSec(d);
    }
    
    const add = perSec * dt;
    if (add > 0){
      state.money += add;
      state.totalEarned += add;
    }

    // Passive gem generation
    const gemChance = dt * (0.002 * (1 + state.rebirthPerks.gemBoost*0.1));
    if (Math.random() < gemChance) {
      state.gems += 1;
      updateTopbar();
    }

    // Passive research generation
    if (state.dealers.some(d => d.category === 'lab' && d.count > 0)) {
      const researchChance = dt * 0.001 * (1 + state.rebirthPerks.researchBoost*0.1);
      if (Math.random() < researchChance) {
        state.research += 1;
      }
    }

    // Update UI
    updateTopbar();
    audio.updatePhase();

    requestAnimationFrame(tick);
  }

  function defaultState(){
    return {
      money: 0, totalEarned: 0, gems: 0, rebirthCoins: 0, research: 0, reputation: 0,
      gameTime: Date.now(), timeSpeed: 1, weather: 'sunny', weatherTimer: 300,
      click: { value: 1, xp: 0, level: 1, xpMax: 20, mult: 1 },
      prestige: { level: 0, points: 0, class: null, skills: {} },
      inventory: [], collections: { items: {}, achievements: {} },
      dealers: [
        ["weed", 15000, 8, "🌿", 1.0, "street"],
        ["coke", 45000, 25, "🥤", 1.05, "street"], 
        ["shrooms", 120000, 65, "🍄", 1.1, "natural"],
        ["lsd", 300000, 160, "🌀", 1.15, "synthetic"],
        ["mdma", 750000, 400, "💖", 1.2, "synthetic"],
        ["molly", 1900000, 1000, "💊", 1.25, "synthetic"],
        ["meth", 4800000, 2500, "⚗️", 1.3, "lab"],
        ["heroin", 12000000, 6200, "🪡", 1.35, "import"],
        ["crack", 30000000, 15500, "🧊", 1.4, "street"],
        ["fentanyl", 75000000, 38000, "☠️", 1.45, "lab"],
        ["synthetic_blend", 200000000, 95000, "🧪", 1.5, "lab"],
        ["digital_coin", 500000000, 240000, "💰", 1.55, "cyber"],
        ["alien_tech", 1200000000, 600000, "👽", 1.6, "exotic"],
        ["time_crystals", 3000000000, 1500000, "⏰", 1.65, "temporal"],
        ["dark_matter", 7500000000, 3800000, "🌑", 1.7, "cosmic"]
      ].map(([name, cost, rate, icon, bonus, category]) => ({
        name, icon, category, count: 0, baseCost: cost, baseRate: rate, bonus,
        valueMult: 1, speedMult: 1, nextCost: cost, minigameBonus: 1, contracts: []
      })),
      upgrades: [], mergedUpgrades: [], quests: [], contracts: [], events: [],
      npcs: {}, news: { current: null, timer: 0, effects: {} },
      leaderboard: { score: 0, rank: 999999 },
      ach: {}, streak: { day:0, last:0 },
      sfx: false, musicVolume: 0.3, theme: 'theme-blue',
      autoClickEnabled: false, autoClickSpeed: 1, gemUpgrades: [],
      rebirthPerks: { clickMult: 0, passiveMult: 0, gemBoost: 0, researchBoost: 0, weatherResistance: 0, prestigeBonus: 0 }
    };
  }

  function updateNPCs(){
    const container = el('#npcsList');
    if (!container) return;
    
    container.innerHTML = '';
    
    Object.keys(npcs.characters).forEach(id => {
      const npc = npcs.characters[id];
      const relationship = npc.relationship || 0;
      
      const card = document.createElement('div');
      card.className = 'card';
      card.innerHTML = `
        <div class="row">
          <div style="font-size: 24px;">${npc.icon}</div>
          <div>
            <div style="font-weight: 700;">${npc.name}</div>
            <div class="meta">Relationship: ${relationship}</div>
          </div>
          <button class="ghost">talk</button>
        </div>
      `;
      
      const talkBtn = card.querySelector('button');
      talkBtn.addEventListener('click', () => {
        npcs.interact(id);
      });
      
      container.appendChild(card);
    });
  }

  function refreshAll(){
    document.body.className = state.theme;
    updateDealers();
    updateClickerUpgrades();
    updateGemUpgrades();
    updateNPCs();
    updateDailySpin();
    updateTopbar();
  }

  // Initialize everything
  function start(){
    load();
    bindTabs();
    bindThemeButtons();
    bindSettingsButtons();
    refreshAll();
    
    document.addEventListener('click', audio.init, { once: true });

    // Enhanced sell button with hold functionality
    const sellBtn = el('#sellBtn');
    
    // Mouse events
    sellBtn.addEventListener('mousedown', () => {
      onSell();
      autoClick.startHold();
    });
    sellBtn.addEventListener('mouseup', autoClick.stopHold);
    sellBtn.addEventListener('mouseleave', autoClick.stopHold);
    
    // Touch events for mobile
    sellBtn.addEventListener('touchstart', (e) => {
      e.preventDefault();
      onSell();
      autoClick.startHold();
    });
    sellBtn.addEventListener('touchend', (e) => {
      e.preventDefault();
      autoClick.stopHold();
    });
    sellBtn.addEventListener('touchcancel', autoClick.stopHold);

    // Daily spin button
    const spinBtn = el('#spinBtn');
    if (spinBtn) {
      spinBtn.addEventListener('click', async () => {
        if (dailySpin.canSpin()) {
          const prize = await dailySpin.spin();
          if (prize) {
            const resultEl = el('#spinResult');
            if (resultEl) {
              resultEl.textContent = `🎉 You won ${prize.icon} ${prize.name}!`;
              resultEl.style.color = 'var(--good)';
            }
          }
          // Re-enable button after animation
          spinBtn.disabled = false;
        } else {
          audio.error();
          shake(spinBtn);
        }
      });
    }

    // Initialize systems
    weather.change();
    quests.generate();
    updateDailySpin();
    
    // Start main loop
    requestAnimationFrame(tick);
  }

  if (document.readyState !== 'loading') start();
  else document.addEventListener('DOMContentLoaded', start);
})();
