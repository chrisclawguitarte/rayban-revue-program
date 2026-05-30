(function () {
  "use strict";

  var ACTS = [
    { number: 1, section: "Act One", title: "Revue Opening Number", className: "Full Cast", teacher: "Beau Fournier" },
    { number: 2, section: "Act One", title: "30 for 30", className: "Thursday 4:00 PM Pop Dance - Beg (Ages 10-13)", teacher: "Marc Miranda" },
    { number: 3, section: "Act One", title: "I Feel Good", className: "Tuesday 6:00 PM K-Pop - Beg (Ages 6-9)", teacher: "Ally Vega" },
    { number: 4, section: "Act One", title: "Girl Group", className: "Tuesday 6:00 PM Tap - Int (Ages 9-12)", teacher: "Jaclyn Marion" },
    { number: 5, section: "Act One", title: "Tap It Up", className: "Elite Competition Team", teacher: "Lilliana Silva" },
    { number: 6, section: "Act One", title: "Don't Stop", className: "Junior Hit List", teacher: "Marc Miranda" },
    { number: 7, section: "Act One", title: "Gas Break Dip", className: "Hit List", teacher: "Marc Miranda" },
    { number: 8, section: "Act One", title: "Fairies", className: "Saturday 9:00 AM Ballet - Int (Ages 6-9)", teacher: "Maya Winters" },
    { number: 9, section: "Act One", title: "House Work", className: "Tuesday 4:00 PM Pop Dance - Beg/Int (Ages 10+)", teacher: "Josue Garcia" },
    { number: 10, section: "Act One", title: "Boogie", className: "Saturday 12:30 PM Pop Dance - Beg (Ages 6-9)", teacher: "Marc Miranda" },
    { number: 11, section: "Act One", title: "Who Says", className: "Saturday 11:30 AM Ballet/Tap - Beg (Ages 4-5)", teacher: "Payal Parida" },
    { number: 12, section: "Act One", title: "How It's Done", className: "Tuesday 5:00 PM K-Pop - Beg/Int (Ages 10-13)", teacher: "Ally Vega" },
    { number: 13, section: "Act One", title: "Day Dreamin", className: "Saturday 11:30 AM Pop Dance - Beg/Int (Ages 9-13)", teacher: "Marc Miranda" },
    { number: 14, section: "Act One", title: "Dynamite", className: "Monday 5:00 PM K-Pop - Beg/Int (Ages 6-9)", teacher: "Ally Vega" },
    { number: 15, section: "Act One", title: "One", className: "Tuesday 5:00 PM Musical Theater - Beg/Int (Ages 9-12)", teacher: "Jaclyn Marion" },
    { number: 16, section: "Act One", title: "B is For Breaking", className: "Tuesday 7:00 PM Breaking - Beg/Int (Ages 10+)", teacher: "Oscar Cayetano" },
    { number: 17, section: "Act Two", title: "Void", className: "Entourage Competition Team", teacher: "Maya Winters, Natalie Bojorquez" },
    { number: 18, section: "Act Two", title: "Happy", className: "Saturday 10:30 AM Jazz - Int (Ages 6-9)", teacher: "Jaclyn Marion" },
    { number: 19, section: "Act Two", title: "Zoom In On Me", className: "Entourage Competition Team", teacher: "Natalie Bojorquez" },
    { number: 20, section: "Act Two", title: "City of Stars", className: "Saturday 11:30 AM Ballet - Beg (Ages 6-9)", teacher: "Kai Ogawa" },
    { number: 21, section: "Act Two", title: "What Is It", className: "Mini Hit List", teacher: "Marc Miranda" },
    { number: 22, section: "Act Two", title: "Type", className: "Entourage Juniors Competition Team", teacher: "Josue Garcia, Lilliana Silva" },
    { number: 23, section: "Act Two", title: "Pink Party", className: "Elite Competition Team", teacher: "Josue Garcia, Lilliana Silva" },
    { number: 24, section: "Act Two", title: "Band4Band", className: "Junior Hit List", teacher: "Marc Miranda" },
    { number: 25, section: "Act Two", title: "Bananas", className: "Saturday 1:30 PM Intro to Hip Hop - Beg (Ages 5-8)", teacher: "Marc Miranda" },
    { number: 26, section: "Act Two", title: "Supernatural", className: "Tuesday 4:00 PM K-Pop - Int (Ages 6-9)", teacher: "Ally Vega" },
    { number: 27, section: "Act Two", title: "Boom Boom Pow", className: "Rookies Competition Team", teacher: "Laura Ksobiech" },
    { number: 28, section: "Act Two", title: "Springtide", className: "Elite Competition Team", teacher: "Leslie Duner, Maya Winters" },
    { number: 29, section: "Act Two", title: "Get 'Em", className: "Hit List", teacher: "Marc Miranda" },
    { number: 30, section: "Act Two", title: "Grown Up Get Down", className: "Grown Up Number", teacher: "Tu DeVera, Marc Miranda, Matthew Sanchez, Josue Garcia" },
    { number: 31, section: "Act Two", title: "Instructor Dance/Finale", className: "EDS Staff / Full Cast", teacher: "Beau Fournier & EDS Instructors" }
  ];

  var STORAGE_KEY = "rayban-revue-program-index";
  var state = {
    index: readIndex(),
    focusIndex: 1
  };

  var elements = {
    pageCount: byId("page-count"),
    progressBar: byId("progress-bar"),
    sectionLabel: byId("section-label"),
    actNumber: byId("act-number"),
    actTitle: byId("act-title"),
    classValue: byId("class-value"),
    teacherValue: byId("teacher-value"),
    afterValue: byId("after-value")
  };

  function byId(id) {
    return document.getElementById(id);
  }

  function readIndex() {
    var stored = 0;
    try {
      stored = Number(localStorage.getItem(STORAGE_KEY));
    } catch (error) {
      stored = 0;
    }
    if (!Number.isFinite(stored)) {
      return 0;
    }
    return Math.max(0, Math.min(ACTS.length - 1, stored));
  }

  function saveIndex() {
    try {
      localStorage.setItem(STORAGE_KEY, String(state.index));
    } catch (error) {
      return;
    }
  }

  function fitText(element, baseClass, text) {
    element.classList.remove(baseClass + "-long", baseClass + "-xlong");
    if (text.length > 42) {
      element.classList.add(baseClass + "-xlong");
    } else if (text.length > 26) {
      element.classList.add(baseClass + "-long");
    }
  }

  function afterLabel(index) {
    if (index === 15) {
      return "Intermission, then #17 Void";
    }
    if (index >= ACTS.length - 1) {
      return "Finale";
    }
    var next = ACTS[index + 1];
    return "#" + next.number + " " + next.title;
  }

  function renderProgress() {
    elements.progressBar.innerHTML = "";
    ACTS.forEach(function (act, index) {
      var segment = document.createElement("div");
      segment.className = "progress-segment";
      segment.setAttribute("aria-label", "Act " + act.number);
      if (index < state.index) {
        segment.classList.add("is-done");
      }
      if (index === state.index) {
        segment.classList.add("is-current");
      }
      elements.progressBar.appendChild(segment);
    });
  }

  function render() {
    var act = ACTS[state.index];
    elements.pageCount.textContent = act.number + " / " + ACTS.length;
    elements.sectionLabel.textContent = act.section;
    elements.actNumber.textContent = String(act.number);
    elements.actTitle.textContent = act.title;
    elements.classValue.textContent = act.className;
    elements.teacherValue.textContent = act.teacher;
    elements.afterValue.textContent = afterLabel(state.index);

    fitText(elements.actTitle, "title", act.title);
    fitText(elements.classValue, "value", act.className);
    fitText(elements.teacherValue, "value", act.teacher);
    renderProgress();
    syncFocus();
    saveIndex();
  }

  function move(delta) {
    var next = state.index + delta;
    if (next < 0) {
      next = 0;
    }
    if (next >= ACTS.length) {
      next = ACTS.length - 1;
    }
    if (next !== state.index) {
      state.index = next;
      render();
    }
  }

  function jumpTo(number) {
    var index = ACTS.findIndex(function (act) {
      return act.number === number;
    });
    if (index >= 0) {
      state.index = index;
      render();
    }
  }

  function focusables() {
    return Array.prototype.slice.call(document.querySelectorAll(".focusable"));
  }

  function syncFocus() {
    var controls = focusables();
    controls.forEach(function (control, index) {
      control.classList.toggle("is-focused", index === state.focusIndex);
    });
  }

  function moveFocus(delta) {
    var controls = focusables();
    if (!controls.length) {
      return;
    }
    state.focusIndex = (state.focusIndex + delta + controls.length) % controls.length;
    controls[state.focusIndex].focus();
    syncFocus();
  }

  function activateFocused() {
    var controls = focusables();
    if (controls[state.focusIndex]) {
      controls[state.focusIndex].click();
    }
  }

  function handleAction(action) {
    if (action === "previous") {
      move(-1);
    } else if (action === "next") {
      move(1);
    } else if (action === "act-one") {
      jumpTo(1);
    } else if (action === "act-two") {
      jumpTo(17);
    }
  }

  document.addEventListener("click", function (event) {
    var button = event.target.closest("[data-action]");
    if (!button) {
      return;
    }
    var controls = focusables();
    state.focusIndex = Math.max(0, controls.indexOf(button));
    handleAction(button.getAttribute("data-action"));
    syncFocus();
  });

  document.addEventListener("keydown", function (event) {
    if (event.key === "ArrowRight") {
      event.preventDefault();
      move(1);
    } else if (event.key === "ArrowLeft") {
      event.preventDefault();
      move(-1);
    } else if (event.key === "ArrowDown") {
      event.preventDefault();
      moveFocus(1);
    } else if (event.key === "ArrowUp") {
      event.preventDefault();
      moveFocus(-1);
    } else if (event.key === "Enter") {
      event.preventDefault();
      activateFocused();
    }
  });

  if ("serviceWorker" in navigator) {
    window.addEventListener("load", function () {
      navigator.serviceWorker.register("service-worker.js");
    });
  }

  render();
  window.RAYBAN_REVUE_PROGRAM = {
    acts: ACTS.length,
    first: ACTS[0],
    last: ACTS[ACTS.length - 1],
    getAct: function (number) {
      return ACTS.find(function (act) {
        return act.number === number;
      });
    }
  };
}());
