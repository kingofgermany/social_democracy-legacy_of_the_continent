(function() {
  try {
    const previous = ['schumacher','eu','plakat','Banners'].join(' ');
    const prefix = previous + '_' + ['Plan','B','Mod','Workshop'].join(' ') + '_save';
    for (const key of Object.keys(localStorage)) {
      if (!key.startsWith(prefix)) continue;
      const next = 'SDLC_kingofgermany_save' + key.slice(prefix.length);
      if (localStorage.getItem(next) === null) localStorage.setItem(next,localStorage.getItem(key));
    }
  } catch (_) {  }
  var game;
  var ui;

  var DateOptions = {hour: 'numeric',
                 minute: 'numeric',
                 second: 'numeric',
                 year: 'numeric',
                 month: 'short',
                 day: 'numeric' };

  function openingMenu(){
    const list=document.querySelector('#content ul.choices');
    if(!list||list.querySelector('.title-action'))return;
    document.querySelectorAll('#content .frontispiece,#content .cover-byline').forEach(el=>el.remove());
    const plate=document.createElement('figure');
    plate.className='frontispiece';
    const photos=[
      ['https://germanhistorydocs.org/media/volume-8/image-2542/74147_ca_object_representations_media_4685_frontend.jpg','schumacher'],
      ['https://api.multimedia.europarl.europa.eu/documents/20125/69461539/oldhc.jpg','eu'],
      ['https://www.plakatkontor.de/images/207beckerk22_k221796spdzielsozialismus.jpg','plakat']
    ];
    for(const [src,alt] of photos){
      const img=new Image();
      img.alt=alt;
      img.onerror=()=>{img.remove();plate.classList.add('incomplete')};
      img.src=src;
      plate.append(img);
    }
    list.before(plate);
    const end=list.lastElementChild;
    const author=document.createElement('div');
    author.className='cover-byline';
    author.textContent='by kingofgermany, based on works by Autumn Chen and originn0*';
    plate.before(author);
    for(const [title,action] of [['Load game',()=>dendryUI.showSaveSlots()],['Library',()=>document.getElementById('library-link').click()],['Options',()=>dendryUI.showOptions()]]){
      const li=document.createElement('li'),b=document.createElement('button');
      b.type='button';b.className='title-action';b.textContent=title;
      b.addEventListener('click',action);
      li.append(b);list.insertBefore(li,end);
    }
  }

  const choiceMotionKey = 'SDLC_choice_motion';
  function loadChoiceMotion(ui) {
    try { ui.animate = localStorage.getItem(choiceMotionKey) === 'on'; }
    catch (_) { ui.animate = false; }
  }
  var main = function(dendryUI) {
    ui = dendryUI;
    game = ui.game;
    loadChoiceMotion(ui);
    const engine=ui.dendryEngine;
    const choose=engine.choose.bind(engine);
    engine.choose=function(index){
      const option=engine.choiceCache && engine.choiceCache[index];
      if(option && option.canChoose && option.id==='root.start_menu')return restartGame();
      return choose(index);
    };
    const restore=ui.dendryEngine.setState.bind(ui.dendryEngine);
    ui.dendryEngine.setState=function(state){
      if(!state.qualities.chapter && state.qualities.actions_left>1)state.qualities.actions_left=1;
      Ballot.restore(state);
      return restore(state);
    };

    const display=ui.displayContent.bind(ui);
    ui.displayContent=function(paragraphs,photo){
      const e=ui.dendryEngine;
      if(!photo && e && e.state && paragraphs===e.state.currentContent){
        photo=e.getCurrentScene().faceImage;
      }
      const noBackground=ui.disable_bg;
      if(photo)ui.disable_bg=false;
      try{return display(paragraphs,photo)}
      finally{ui.disable_bg=noBackground}
    };
    const decks=ui.displayDecks.bind(ui);
    ui.displayDecks=function(cards){
      decks(cards);
      if(ui.dendryEngine.state.sceneId==='desk'){
        const desc=$('#content .deck-description').last();
        desc.prev('hr').remove();
        $('#content p').filter(function(){return /^(Actions left this month|Each card uses one action)/.test(this.textContent.trim())}).remove();
      }
    };
    const choices=ui.displayChoices.bind(ui);
    ui.displayChoices=function(opts){
      choices(opts);
      Line.warnings();
      Ballot.showResults(ui.dendryEngine.state,opts);
      Line.peaceView(ui.dendryEngine.state);
      if(ui.dendryEngine.state.sceneId==='root.start_menu') openingMenu();
    };
  };

  var TITLE = "Social Democracy: Legacy of the Continent" + '_' + "kingofgermany";

  // the url is a link to game.json
  // test url: https://aucchen.github.io/social_democracy_mods/v0.1.json
  window.loadMod = function(url) {
      ui.loadGame(url);
  };

  window.showStats = function() {
    if (window.dendryUI.dendryEngine.state.sceneId.startsWith('library')) {
        window.dendryUI.dendryEngine.goToScene('backSpecialScene');
    } else {
        window.dendryUI.dendryEngine.goToScene('library');
    }
  };
  
  window.showMods = function() {
    window.hideOptions();
    if (window.dendryUI.dendryEngine.state.sceneId.startsWith('mod_loader')) {
        window.dendryUI.dendryEngine.goToScene('backSpecialScene');
    } else {
        window.dendryUI.dendryEngine.goToScene('mod_loader');
    }
  };
  
  window.showOptions = function() {
      var save_element = document.getElementById('options');
      window.populateOptions();
      save_element.style.display = "block";
      if (!save_element.onclick) {
          save_element.onclick = function(evt) {
              var target = evt.target;
              var save_element = document.getElementById('options');
              if (target == save_element) {
                  window.hideOptions();
              }
          };
      }
  };

  window.hideOptions = function() {
      var save_element = document.getElementById('options');
      save_element.style.display = "none";
  };

  window.disableBg = function() {
      window.dendryUI.disable_bg = true;
      document.body.style.backgroundImage = 'none';
      window.dendryUI.saveSettings();
  };

  window.enableBg = function() {
      window.dendryUI.disable_bg = false;
      window.dendryUI.setBg(window.dendryUI.dendryEngine.state.bg);
      window.dendryUI.saveSettings();
  };

  window.disableAnimate = function() {
      window.dendryUI.animate = false;
      window.dendryUI.saveSettings();
  };

  window.enableAnimate = function() {
      window.dendryUI.animate = true;
      window.dendryUI.saveSettings();
  };

  window.disableAnimateBg = function() {
      window.dendryUI.animate_bg = false;
      window.dendryUI.saveSettings();
  };

  window.enableAnimateBg = function() {
      window.dendryUI.animate_bg = true;
      window.dendryUI.saveSettings();
  };

  window.disableAudio = function() {
      window.dendryUI.toggle_audio(false);
      window.dendryUI.saveSettings();
  };

  window.enableAudio = function() {
      window.dendryUI.toggle_audio(true);
      window.dendryUI.saveSettings();
  };

  window.enableImages = function() {
    window.dendryUI.show_portraits = true;
    window.dendryUI.saveSettings();
   };

  window.disableImages = function() {
    window.dendryUI.show_portraits = false;
    window.dendryUI.saveSettings();
};

window.enableLightMode = function() {
    window.dendryUI.dark_mode = false;
    document.body.classList.remove('dark-mode');
    window.dendryUI.saveSettings();
};
window.enableDarkMode = function() {
    window.dendryUI.dark_mode = true;
    document.body.classList.add('dark-mode');
    window.dendryUI.saveSettings();
};

window.enableGrayMode = function() {
    window.dendryUI.gray_mode = true;
    document.body.classList.add('gray-mode');
    window.dendryUI.saveSettings();
};
window.disableGrayMode = function() {
    window.dendryUI.gray_mode = false;
    document.body.classList.remove('gray-mode');
    window.dendryUI.saveSettings();
};

  // populates the checkboxes in the options view
  window.populateOptions = function() {
    var disable_bg = window.dendryUI.disable_bg;
    var animate = window.dendryUI.animate;
    var disable_audio = window.dendryUI.disable_audio;
    var show_portraits = window.dendryUI.show_portraits;
    if (disable_bg) {
        $('#backgrounds_no')[0].checked = true;
    } else {
        $('#backgrounds_yes')[0].checked = true;
    }
    if (animate) {
        $('#animate_yes')[0].checked = true;
    } else {
        $('#animate_no')[0].checked = true;
    }
    if (disable_audio) {
        $('#audio_no')[0].checked = true;
    } else {
        $('#audio_yes')[0].checked = true;
    }
    if (show_portraits) {
        $('#images_yes')[0].checked = true;
    } else {
        $('#images_no')[0].checked = true;
    }
    if (window.dendryUI.dark_mode) {
        $('#dark_mode')[0].checked = true;
    } else {
        $('#light_mode')[0].checked = true;
    }
    if (window.dendryUI.gray_mode) {
        $('#gray_on')[0].checked = true;
    } else {
        $('#gray_no')[0].checked = true;
    }
  };

  
  // This function allows you to modify the text before it's displayed.
  // E.g. wrapping chat-like messages in spans.
  window.displayText = function(text) {
      return text;
  };

  // This function allows you to do something in response to signals.
  window.handleSignal = function(signal, event, scene_id) {
  };
  
  // This function runs on a new page. Right now, this auto-saves.
  window.onNewPage = function() {
    var scene = window.dendryUI.dendryEngine.state.sceneId;
    if (scene != 'root' && !window.justLoaded) {
        window.dendryUI.autosave();
    }
    if (window.justLoaded) {
        window.justLoaded = false;
    }
  };

  window.updateSidebar = function() {
      $('#qualities').empty();
      var scene = dendryUI.game.scenes[window.statusTab];
      dendryUI.dendryEngine._runActions(scene.onArrival);
      var displayContent = dendryUI.dendryEngine._makeDisplayContent(scene.content, true);
      $('#qualities').append(dendryUI.contentToHTML.convert(displayContent));
  };

  window.updateSidebarRight = function() {
    $('#qualities_right').empty();
    var scene = dendryUI.game.scenes[window.statusTabRight];
    dendryUI.dendryEngine._runActions(scene.onArrival);
    var displayContent = dendryUI.dendryEngine._makeDisplayContent(scene.content, true);
    $('#qualities_right').append(dendryUI.contentToHTML.convert(displayContent));
};

  window.changeTab = function(newTab, tabId, isRight) {
      if (tabId == 'poll_tab' && (dendryUI.dendryEngine.state.qualities.historical_mode || dendryUI.dendryEngine.state.qualities.rubicon)) {
          if (dendryUI.dendryEngine.state.qualities.historical_mode && !dendryUI.dendryEngine.state.qualities.rubicon) window.alert('Polls are not available in historical mode.');
          if (dendryUI.dendryEngine.state.qualities.rubicon) window.alert('Polls are not available after crossing the rubicon.');
          return;
      }
      var tabButton = document.getElementById(tabId);
      var tabButtons = document.getElementsByClassName('tab_button');
      for (i = 0; i < tabButtons.length; i++) {
        tabButtons[i].className = tabButtons[i].className.replace(' active', '');
      }
      tabButton.className += ' active';
      if (isRight) {
        window.statusTabRight = newTab;
        window.updateSidebarRight();
        } else {
          window.statusTab = newTab;
          window.updateSidebar();
    }
  };

  window.onDisplayContent = function() {
      window.updateSidebar();
      window.updateSidebarRight();
  };

  window.toggleDem = function toggleDemographicTable() {
      const resultsDiv = document.getElementById('results');
      // Toggle display between 'none' and 'block'
      if (resultsDiv.style.display === 'none' || resultsDiv.style.display === '') {
          resultsDiv.style.display = 'block'; // or 'table' for the table specifically
      } else {
          resultsDiv.style.display = 'none';
      }
  };
  window.toggleGraph = function toggleGraph() {
      const svgElement = document.getElementById('party_support_history');
      if (svgElement.style.display === 'none' || svgElement.style.display === '') {
          svgElement.style.display = 'block';
      } else {
          svgElement.style.display = 'none';
      }
  };
  window.toggleElectionGraph = function toggleElectionGraph() {
      const svgElement = document.getElementById('election_history');
      if (svgElement.style.display === 'none' || svgElement.style.display === '') {
          svgElement.style.display = 'block';
      } else {
          svgElement.style.display = 'none';
      }
  };
  window.toggleNews = function toggleNews() {
      const elements = document.querySelectorAll('.global');
      const elements2 = document.querySelectorAll('.domestic');
      const button = document.getElementById('news_tab');

      if (!button) {
          console.error('Button with id "news_tab" not found.');
          return;
      }

      elements.forEach(function (element) {
          if (element.style.display !== 'block') {
              element.style.display = 'block';
              button.innerHTML = "View Domestic News";
          } else {
              element.style.display = 'none';
              button.innerHTML = "View International News";
          }
      });

      elements2.forEach(function (element) {
          if (element.style.display !== 'none') {
              element.style.display = 'none';
          } else {
              element.style.display = 'block';
          }
      });

      button.style.backgroundColor = '#dddddd';
  };

  /*
   * This function copied from the code for Infinite Space Battle Simulator
   *
   * quality - a number between max and min
   * qualityName - the name of the quality
   * max and min - numbers
   * colors - if true/1, will use some color scheme - green to yellow to red for high to low
   * */
  window.generateBar = function(quality, qualityName, max, min, colors) {
      var bar = document.createElement('div');
      bar.className = 'bar';
      var value = document.createElement('div');
      value.className = 'barValue';
      var width = (quality - min)/(max - min);
      if (width > 1) {
          width = 1;
      } else if (width < 0) {
          width = 0;
      }
      value.style.width = Math.round(width*100) + '%';
      if (colors) {
          value.style.backgroundColor = window.probToColor(width*100);
      }
      bar.textContent = qualityName + ': ' + quality;
      if (colors) {
          bar.textContent += '/' + max;
      }
      bar.appendChild(value);
      return bar;
  };

// --- Boombox music player ---
window._musicPlaylist = [
    { name: "Frühlingslied", src: "music/1928_1930/FruhlingsliedMendelssohn.mp3" },
    { name: "Berliner Luft", src: "music/1928_1930/berliner_luft_1965.mp3" },
    { name: "Die Gedanken Sind Frei", src: "music/1928_1930/die-gedanken-sind-frei.mp3" },
    { name: "Liebesfreud", src: "music/1928_1933/liebesfreud.mp3" },
    { name: "Die Internationale", src: "music/1930_1933/die-internationale.ogg" },
    { name: "Sozialistenmarsch", src: "music/1928_1933/sozialistenmarsch.mp3" },
    { name: "Zwei kleine Italiener", src: "music/1928_1933/zwei-kleine-italiener(1).mp3" },
    { name: "Beiß nicht gleich in jeden Apfel", src: "music/1928_1933/beiss-nicht-gleich-in-jeden-apfel.mp3" }
];
window._musicIndex = 0;
window._musicAudio = new Audio();
window._musicPlaying = false;

window._musicLoadTrack = function(index) {
    var track = window._musicPlaylist[index];
    window._musicAudio.src = track.src;
    var nameEl = document.getElementById('boombox-track-name');
    if (nameEl) {
        nameEl.textContent = track.name;
        nameEl.style.fontSize = '0.7em';
        // shrink in small steps until the text actually fits its container
        var attempts = 0;
        while (nameEl.scrollWidth > nameEl.clientWidth && attempts < 15) {
            var current = parseFloat(getComputedStyle(nameEl).fontSize);
            nameEl.style.fontSize = (current - 1) + 'px';
            attempts++;
        }
    }
};

window._musicPlay = function() {
    if (!window._musicAudio.src) {
        window._musicLoadTrack(window._musicIndex);
    }
    if (window._musicPlaying) {
        window._musicAudio.pause();
        window._musicPlaying = false;
    } else {
        window._musicAudio.play();
        window._musicPlaying = true;
    }
    window._musicUpdateUI();
};

window._musicNext = function() {
    window._musicIndex = (window._musicIndex + 1) % window._musicPlaylist.length;
    window._musicLoadTrack(window._musicIndex);
    if (window._musicPlaying) { window._musicAudio.play(); }
    window._musicUpdateUI();
};

window._musicPrev = function() {
    window._musicIndex = (window._musicIndex - 1 + window._musicPlaylist.length) % window._musicPlaylist.length;
    window._musicLoadTrack(window._musicIndex);
    if (window._musicPlaying) { window._musicAudio.play(); }
    window._musicUpdateUI();
};

window._musicSetVolume = function(value) {
    window._musicAudio.volume = value / 100;
};
// apply the initial volume on load
window._musicAudio.volume = 0.7;

window._musicUpdateUI = function() {
    var playBtn = document.getElementById('boombox-play');
    var boombox = document.getElementById('boombox');
    if (playBtn) { playBtn.textContent = window._musicPlaying ? '⏸' : '▶'; }
    if (boombox) { boombox.classList.toggle('playing', window._musicPlaying); }
};

// auto-advance to next track when one ends (cycles the playlist automatically)
window._musicAudio.addEventListener('ended', function() {
    window._musicNext();
});
window._musicAudio.addEventListener('error', function(e) {
    console.error('Audio error on track', window._musicIndex, window._musicPlaylist[window._musicIndex], window._musicAudio.error);
});
  window.justLoaded = true;
  window.statusTab = "status";
  window.statusTabRight = "status_right";
  window.dendryModifyUI = main;
  console.log("Modifying stats: see dendryUI.dendryEngine.state.qualities");

  window.onload = function() {
    window.dendryUI.loadSettings({show_portraits: true});
    if (window.dendryUI.dark_mode) {
        document.body.classList.add('dark-mode');
    }
    if (window.dendryUI.gray_mode) {
        document.body.classList.add('gray-mode');
    }
    window.pinnedCardsDescription = "Advisor cards - actions are only usable once per 6 months.";
    window.statusTab = "status";
    window.updateSidebar();
    window.statusTabRight = "status_right";
    window.updateSidebarRight();
  };

document.addEventListener('mousemove', e => {
    document.querySelectorAll('.option-tooltip').forEach(el => {
        el.style.setProperty('--mouse-x', e.clientX + 'px');
        el.style.setProperty('--mouse-y', e.clientY + 'px');
    });
});  
}());
