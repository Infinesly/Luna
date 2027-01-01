(function(){let e=document.createElement(`link`).relList;if(e&&e.supports&&e.supports(`modulepreload`))return;for(let e of document.querySelectorAll(`link[rel="modulepreload"]`))t(e);new MutationObserver(e=>{for(let n of e)if(n.type===`childList`)for(let e of n.addedNodes)e.tagName===`LINK`&&e.rel===`modulepreload`&&t(e)}).observe(document,{childList:!0,subtree:!0});function t(e){var t;if(e.ep)return;e.ep=!0;let n=(t={},e.integrity&&(t.integrity=e.integrity),e.referrerPolicy&&(t.referrerPolicy=e.referrerPolicy),t.credentials=e.crossOrigin===`use-credentials`?`include`:e.crossOrigin===`anonymous`?`omit`:`same-origin`,t);fetch(e.href,n).catch(()=>{})}})(),document.documentElement.lang=`en-GB`;var e=[],t=[],n,r=null,i=null,a=null,o=`periods`,s=`dailyLogs`,c=new Date(new Date().getFullYear(),new Date().getMonth(),1),l=[`Cramps`,`Headache`,`Bloating`,`Fatigue`,`Mood changes`,`Back pain`,`Acne`,`Breast tenderness`,`Nausea`,`Other`];function u(){return new Promise((e,t)=>{let n=indexedDB.open(`LunaDatabase`,2);n.onupgradeneeded=e=>{let t=e.target.result;t.objectStoreNames.contains(o)||t.createObjectStore(o,{keyPath:`id`}),t.objectStoreNames.contains(s)||t.createObjectStore(s,{keyPath:`id`})},n.onsuccess=t=>{let n=t.target.result;n.onversionchange=()=>n.close(),e(n)},n.onerror=()=>t(n.error)})}function d(e,t){return new Promise((r,i)=>{let a=n.transaction(e,`readwrite`);a.objectStore(e).put(t),a.oncomplete=()=>r(),a.onerror=()=>i(a.error),a.onabort=()=>i(a.error)})}function f(e){return new Promise((t,r)=>{let i=n.transaction(e,`readonly`).objectStore(e).getAll();i.onsuccess=()=>t(i.result),i.onerror=()=>r(i.error)})}function p(e,t){return new Promise((r,i)=>{let a=n.transaction(e,`readwrite`);a.objectStore(e).delete(t),a.oncomplete=()=>r(),a.onerror=()=>i(a.error),a.onabort=()=>i(a.error)})}document.querySelector(`#app`).innerHTML=`
  <div class="app-container">

    <aside class="sidebar">

      <h2 class="logo">Luna</h2>

      <p class="subtitle">Your private space</p>

      <nav>
        <button class="nav-button active" data-page="dashboard">
          Dashboard
        </button>

        <button class="nav-button" data-page="calendar">
          Calendar
        </button>

        <button class="nav-button" data-page="daily-log">
          Daily Log
        </button>

        <button class="nav-button" data-page="insights">
          Insights
        </button>

        <button class="nav-button" data-page="settings">
          Settings
        </button>
      </nav>

      <div class="sidebar-footer">
        Private by design.
      </div>

    </aside>

    <main class="main-content">
      <div id="page-content"></div>
    </main>

  </div>
`;var m=document.querySelectorAll(`.nav-button`);function h(){let n=document.querySelector(`#page-content`),r=D();n.innerHTML=`

    <header class="page-header">

      <div>
        <h1>Welcome to Luna</h1>
        <p>Your personal cycle tracking space.</p>
      </div>

    </header>

    <section class="dashboard-grid">

      <div class="card">
        <h3>Recorded Periods</h3>
        <p class="card-number">${e.length}</p>
        <p>Total recorded periods</p>
      </div>

      <div class="card">
        <h3>Daily Logs</h3>
        <p class="card-number">${t.length}</p>
        <p>Days with saved entries</p>
      </div>

      <div class="card">
        <h3>Average Cycle</h3>

        <p class="card-number">
          ${r.averageCycle===null?`--`:r.averageCycle+` days`}
        </p>

        <p>Based on recorded intervals</p>
      </div>

    </section>

    <section class="welcome-card">

      <h2>Your tracking journey starts here.</h2>

      <p>
        Record period dates and add daily notes
        about symptoms and how you feel.
      </p>

      <button class="primary-button" id="open-calendar">
        Open Calendar
      </button>

      <button class="primary-button" id="open-daily-log">
        Open Daily Log
      </button>

      <button class="primary-button" id="open-insights">
        View Insights
      </button>

    </section>

  `,document.querySelector(`#open-calendar`).addEventListener(`click`,()=>document.querySelector(`[data-page="calendar"]`).click()),document.querySelector(`#open-daily-log`).addEventListener(`click`,()=>document.querySelector(`[data-page="daily-log"]`).click()),document.querySelector(`#open-insights`).addEventListener(`click`,()=>document.querySelector(`[data-page="insights"]`).click())}function g(){let t=document.querySelector(`#calendar-grid`),n=document.querySelector(`#month-year`);if(!t||!n)return;let a=c.getFullYear(),o=c.getMonth(),s=new Date(a,o,1).getDay(),l=new Date(a,o+1,0).getDate();n.textContent=c.toLocaleDateString(`en-GB`,{month:`long`,year:`numeric`}),t.innerHTML=``,[`Sun`,`Mon`,`Tue`,`Wed`,`Thu`,`Fri`,`Sat`].forEach(e=>{let n=document.createElement(`div`);n.className=`weekday`,n.textContent=e,t.appendChild(n)});for(let e=0;e<s;e++){let e=document.createElement(`div`);e.className=`calendar-empty`,t.appendChild(e)}let u=O(new Date);for(let n=1;n<=l;n++){let s=O(new Date(a,o,n)),c=document.createElement(`button`);c.className=`calendar-day`,c.textContent=n,e.some(e=>{let t=e.endDate||u;return s>=e.startDate&&s<=t})&&c.classList.add(`period-day`),s===u&&c.classList.add(`today`),(s===r||s===i)&&c.classList.add(`selected-date`),c.addEventListener(`click`,()=>{s===r||s===i?i=r=null:!r||i?(r=s,i=null):s<r?(i=r,r=s):i=s,document.querySelector(`#period-start`).value=r||``,document.querySelector(`#period-end`).value=i||``,document.querySelector(`#date-status`).textContent=``,g()}),t.appendChild(c)}}function _(t,n,r=null){let i=n||`9999-12-31`;return e.some(e=>e.id!==r&&t<=(e.endDate||`9999-12-31`)&&i>=e.startDate)}async function v(){let t=document.querySelector(`#period-start`).value,n=document.querySelector(`#period-end`).value,a=document.querySelector(`#period-start-time`),s=document.querySelector(`#period-end-time`),c=a.value||null,l=s.value||null,u=document.querySelector(`#date-status`);if(!t){u.textContent=`Please select a starting date.`;return}if(n&&n<t){u.textContent=`End date cannot be before start date.`;return}if(n&&n===t&&c&&l&&l<c){u.textContent=`End time cannot be before start time on the same date.`;return}if(!n&&l){u.textContent=`Please select an end date before entering an end time.`;return}if(_(t,n)){u.textContent=`These dates overlap with an existing period.`;return}if(!c&&confirm(`Would you like to add the period start time?`)){u.textContent=`Please enter the start time, then select Save Period again.`,a.focus();return}if(n&&!l&&confirm(`Would you like to add the period end time?`)){u.textContent=`Please enter the end time, then select Save Period again.`,s.focus();return}let f={id:crypto.randomUUID(),startDate:t,startTime:c,endDate:n||null,endTime:n?l:null};try{await d(o,f),e.push(f),b(),u.textContent=n?`Period successfully recorded.`:`Period started successfully. You can add the end date later.`,i=r=null,document.querySelector(`#period-start`).value=``,document.querySelector(`#period-end`).value=``,a.value=``,s.value=``,g(),x()}catch(e){console.error(`Database save failed:`,e),u.textContent=`Unable to save period. Please try again.`}}async function y(t){let n=document.querySelector(`#end-date-${t.id}`),r=document.querySelector(`#end-time-${t.id}`),i=document.querySelector(`#end-status-${t.id}`),a=n.value,s=r.value||null;if(!a){i.textContent=`Please select an ending date.`;return}if(a<t.startDate){i.textContent=`End date cannot be before start date.`;return}if(a===t.startDate&&t.startTime&&s&&s<t.startTime){i.textContent=`End time cannot be before start time on the same date.`;return}if(_(t.startDate,a,t.id)){i.textContent=`These dates overlap with another period.`;return}if(!s&&confirm(`Would you like to add the period end time?`)){i.textContent=`Please enter the end time, then save again.`,r.focus();return}let c={...t,endDate:a,endTime:s};try{await d(o,c),e=e.map(e=>e.id===t.id?c:e),b(),g(),x()}catch(e){console.error(`End date update failed:`,e),i.textContent=`Unable to update the end date.`}}function b(){e.sort((e,t)=>e.startDate.localeCompare(t.startDate))}function x(){let t=document.querySelector(`#period-history`);t&&(t.innerHTML=``,e.length===0?t.innerHTML=`<p>No periods recorded yet.</p>`:e.forEach(n=>{let r=document.createElement(`div`);r.className=`period-record`;let i=document.createElement(`div`),a=document.createElement(`span`),s=n.endDate?`${j(n.startDate)} → ${j(n.endDate)}`:`${j(n.startDate)} → Ongoing`,c=n.startTime?` | Started at ${M(n.startTime)}`:``,l=n.endTime?` | Ended at ${M(n.endTime)}`:``;if(a.textContent=s+c+l,i.appendChild(a),r.appendChild(i),!n.endDate){let e=document.createElement(`div`);e.className=`period-end-editor`;let t=document.createElement(`input`);t.type=`date`,t.id=`end-date-${n.id}`,t.min=n.startDate,t.lang=`en-GB`,t.setAttribute(`aria-label`,`Period end date`);let i=document.createElement(`input`);i.type=`time`,i.id=`end-time-${n.id}`,i.setAttribute(`aria-label`,`Period end time`);let a=document.createElement(`button`);a.textContent=`Save End Date & Time`,a.className=`primary-button`,a.addEventListener(`click`,()=>{y(n)});let o=document.createElement(`p`);o.id=`end-status-${n.id}`,o.className=`status-message`,e.append(t,i,a,o),r.appendChild(e)}let u=document.createElement(`button`);u.textContent=`Delete`,u.className=`delete-button`,u.addEventListener(`click`,async()=>{if(confirm(`Delete this period record?`))try{await p(o,n.id),e=e.filter(e=>e.id!==n.id),g(),x()}catch(e){console.error(`Database deletion failed:`,e),alert(`Unable to delete this record. Please try again.`)}}),r.appendChild(u),t.appendChild(r)}))}async function S(){let e=document.querySelector(`#log-date`).value,n=document.querySelector(`#symptom-severity`).value,r=document.querySelector(`#daily-notes`).value.trim(),i=document.querySelector(`#log-status`);if(!e){i.textContent=`Please select a date.`;return}if(e>O(new Date)){i.textContent=`A daily log cannot be dated in the future.`;return}let o=[...document.querySelectorAll(`#symptom-options input:checked`)].map(e=>e.value),c=t.find(t=>t.date===e);if(c&&c.id!==a){i.textContent=`A log already exists for this date. Choose Edit to update it.`;return}let l={id:a||e,date:e,symptoms:o,severity:n,notes:r,updatedAt:new Date().toISOString()};try{await d(s,l),a?t=t.map(e=>e.id===a?l:e):t.push(l),E(),w(),C(),i.textContent=`Daily log saved successfully.`}catch(e){console.error(`Daily log save failed:`,e),i.textContent=`Unable to save the daily log. Please try again.`}}function C(){let e=document.querySelector(`#daily-log-history`);e&&(e.innerHTML=``,t.length===0?e.innerHTML=`<p>No daily logs saved yet.</p>`:t.forEach(t=>{let n=document.createElement(`article`);n.className=`period-record`;let r=document.createElement(`h3`);r.textContent=j(t.date),n.appendChild(r);let i=document.createElement(`p`);i.textContent=t.symptoms.length?`Symptoms: ${t.symptoms.join(`, `)}`:`Symptoms: None recorded`,n.appendChild(i);let o=document.createElement(`p`);if(o.textContent=`Intensity: ${t.severity||`Not specified`}`,n.appendChild(o),t.notes){let e=document.createElement(`p`);e.textContent=`Notes: ${t.notes}`,n.appendChild(e)}let s=document.createElement(`button`);s.className=`primary-button`,s.textContent=`Edit`,s.addEventListener(`click`,()=>{{let e=t;a=e.id,document.querySelector(`#daily-log-form-title`).textContent=`Edit Daily Entry`,document.querySelector(`#log-date`).value=e.date,document.querySelector(`#symptom-severity`).value=e.severity||``,document.querySelector(`#daily-notes`).value=e.notes||``,document.querySelectorAll(`#symptom-options input`).forEach(t=>{t.checked=(e.symptoms||[]).includes(t.value)}),document.querySelector(`#save-daily-log`).textContent=`Update Daily Log`,document.querySelector(`#cancel-log-edit`).hidden=!1,document.querySelector(`#log-status`).textContent=``,document.querySelector(`#daily-log-form-title`).scrollIntoView({behavior:`smooth`})}}),n.appendChild(s);let c=document.createElement(`button`);c.className=`delete-button`,c.textContent=`Delete`,c.addEventListener(`click`,()=>{T(t.id)}),n.appendChild(c),e.appendChild(n)}))}function w(){a=null;let e=document.querySelector(`#daily-log-form-title`);e&&(e.textContent=`Add a Daily Entry`,document.querySelector(`#log-date`).value=O(new Date),document.querySelector(`#symptom-severity`).value=``,document.querySelector(`#daily-notes`).value=``,document.querySelectorAll(`#symptom-options input`).forEach(e=>{e.checked=!1}),document.querySelector(`#save-daily-log`).textContent=`Save Daily Log`,document.querySelector(`#cancel-log-edit`).hidden=!0,document.querySelector(`#log-status`).textContent=``)}async function T(e){if(confirm(`Delete this daily log? This cannot be undone.`))try{await p(s,e),t=t.filter(t=>t.id!==e),C()}catch(e){console.error(`Daily log deletion failed:`,e),alert(`Unable to delete this daily log. Please try again.`)}}function E(){t.sort((e,t)=>t.date.localeCompare(e.date))}function D(){let n=[...e].filter(e=>k(e.startDate)).sort((e,t)=>e.startDate.localeCompare(t.startDate)),r=n.filter(e=>k(e.endDate)&&e.endDate>=e.startDate),i=[];for(let e=1;e<n.length;e++){let t=A(n[e-1].startDate),r=A(n[e].startDate),a=Math.round((r-t)/864e5);a>0&&i.push({length:a,startDate:n[e-1].startDate,nextStartDate:n[e].startDate})}let a=i.map(e=>e.length),o=a.length?Math.round(a.reduce((e,t)=>e+t,0)/a.length):null,s=a.length?Math.min(...a):null,c=a.length?Math.max(...a):null,l=a.length>=2?c-s:null,u=r.map(e=>{let t=A(e.startDate),n=A(e.endDate);return{duration:Math.round((n-t)/864e5)+1,startDate:e.startDate,endDate:e.endDate}}).filter(e=>e.duration>0),d=u.map(e=>e.duration),f=d.length?(d.reduce((e,t)=>e+t,0)/d.length).toFixed(1):null,p={};t.forEach(e=>{(e.symptoms||[]).forEach(e=>{p[e]=(p[e]||0)+1})});let m=Object.entries(p).sort((e,t)=>t[1]-e[1]),h={};t.forEach(e=>{if(!k(e.date))return;let t=e.date.substring(0,7);h[t]||(h[t]={}),(e.symptoms||[]).forEach(e=>{h[t][e]=(h[t][e]||0)+1})});let g=Object.entries(h).sort((e,t)=>e[0].localeCompare(t[0])),_=a.length?a[a.length-1]:null,v=a.length>=2?a[a.length-2]:null;return{sortedPeriods:n,completedPeriods:r,cycleLengths:i,cycleValues:a,averageCycle:o,shortestCycle:s,longestCycle:c,cycleVariation:l,durations:u,durationValues:d,averageDuration:f,symptomCounts:p,sortedSymptoms:m,monthlySymptomData:g,latestCycle:_,previousCycle:v,latestDifference:_!==null&&o!==null?_-o:null,previousDifference:_!==null&&v!==null?_-v:null}}function O(e){return`${e.getFullYear()}-${String(e.getMonth()+1).padStart(2,`0`)}-${String(e.getDate()).padStart(2,`0`)}`}function k(e){if(typeof e!=`string`||!/^\d{4}-\d{2}-\d{2}$/.test(e))return!1;let t=A(e);return!Number.isNaN(t.getTime())&&`${t.getUTCFullYear()}-${String(t.getUTCMonth()+1).padStart(2,`0`)}-${String(t.getUTCDate()).padStart(2,`0`)}`===e}function A(e){let[t,n,r]=e.split(`-`).map(Number);return new Date(Date.UTC(t,n-1,r))}function j(e){if(!k(e))return`--`;let[t,n,r]=e.split(`-`);return`${r}/${n}/${t}`}function M(e){if(!e)return``;let[t,n]=e.split(`:`).map(Number),r=t>=12?`PM`:`AM`;return`${t%12||12}:${String(n).padStart(2,`0`)} ${r}`}function N(e){return String(e).replace(/[&<>"']/g,e=>({"&":`&amp;`,"<":`&lt;`,">":`&gt;`,'"':`&quot;`,"'":`&#39;`})[e])}m.forEach(e=>{e.addEventListener(`click`,()=>{m.forEach(e=>e.classList.remove(`active`)),e.classList.add(`active`);let n=e.dataset.page;n===`dashboard`?h():n===`calendar`?function(){let e=document.querySelector(`#page-content`);e.innerHTML=`

    <header class="page-header">
      <div>
        <h1>Cycle Calendar</h1>
        <p>Record and view your period dates.</p>
      </div>
    </header>

    <section class="calendar-section">

      <div class="calendar-header">

        <button id="previous-month" class="month-button">
          &#8592;
        </button>

        <h2 id="month-year"></h2>

        <button id="next-month" class="month-button">
          &#8594;
        </button>

      </div>

      <div class="calendar-grid" id="calendar-grid"></div>

      <div class="calendar-legend">
        <span class="legend-color period-color"></span>
        Recorded period
      </div>

    </section>

    <section class="record-section">

      <h2>Record a Period</h2>

      <p>Select the starting date. The ending date is optional.</p>

      <div class="date-actions">

        <div class="date-field">
          <label for="period-start">Start Date</label>
          <input type="date" id="period-start" lang="en-GB" required>
        </div>

        <div class="date-field">
          <label for="period-end">End Date (Optional)</label>
          <input type="date" id="period-end" lang="en-GB">
        </div>

      </div>

      <div class="date-field">
        <label for="period-start-time">Start Time (Optional)</label>
        <input type="time" id="period-start-time">
      </div>

      <div class="date-field">
        <label for="period-end-time">End Time (Optional)</label>
        <input type="time" id="period-end-time">
      </div>

      <button id="save-period" class="primary-button">
        Save Period
      </button>

      <p id="date-status" class="status-message" aria-live="polite"></p>

    </section>

    <section class="history-section">

      <h2>Period History</h2>

      <div id="period-history"></div>

    </section>

  `,document.querySelector(`#previous-month`).addEventListener(`click`,()=>{c.setMonth(c.getMonth()-1),g()}),document.querySelector(`#next-month`).addEventListener(`click`,()=>{c.setMonth(c.getMonth()+1),g()}),document.querySelector(`#save-period`).addEventListener(`click`,v),document.querySelector(`#period-start`).addEventListener(`change`,e=>{r=e.target.value||null,g()}),document.querySelector(`#period-end`).addEventListener(`change`,e=>{i=e.target.value||null,g()}),g(),x()}():n===`daily-log`?function(){let e=document.querySelector(`#page-content`),t=O(new Date);e.innerHTML=`

    <header class="page-header">

      <div>
        <h1>Daily Log</h1>
        <p>Record symptoms and notes for a particular day.</p>
      </div>

    </header>

    <section class="record-section">

      <h2 id="daily-log-form-title">
        Add a Daily Entry
      </h2>

      <div class="date-field">

        <label for="log-date">Date</label>

        <input
          type="date"
          id="log-date"
          value="${t}"
          max="${t}"
          lang="en-GB"
        >

      </div>

      <div class="date-field">

        <p><strong>Symptoms</strong></p>

        <div class="symptom-grid" id="symptom-options">

          ${l.map(e=>`

            <label class="symptom-option">

              <input
                type="checkbox"
                value="${N(e)}"
              >

              <span>${N(e)}</span>

            </label>

          `).join(``)}

        </div>

      </div>

      <div class="date-field">

        <label for="symptom-severity">
          Overall symptom intensity
        </label>

        <select id="symptom-severity">

          <option value="">Not specified</option>
          <option value="Mild">Mild</option>
          <option value="Moderate">Moderate</option>
          <option value="Severe">Severe</option>

        </select>

      </div>

      <div class="date-field">

        <label for="daily-notes">Notes</label>

        <textarea
          id="daily-notes"
          rows="4"
          maxlength="2000"
          placeholder="Add any notes about today..."
        ></textarea>

      </div>

      <button id="save-daily-log" class="primary-button">
        Save Daily Log
      </button>

      <button id="cancel-log-edit" class="delete-button" hidden>
        Cancel Edit
      </button>

      <p
        id="log-status"
        class="status-message"
        aria-live="polite"
      ></p>

    </section>

    <section class="history-section">

      <h2>Saved Daily Logs</h2>

      <div id="daily-log-history"></div>

    </section>

  `,document.querySelector(`#save-daily-log`).addEventListener(`click`,S),document.querySelector(`#cancel-log-edit`).addEventListener(`click`,w),C()}():n===`insights`?function(){let e=document.querySelector(`#page-content`),{sortedPeriods:n,completedPeriods:r,cycleLengths:i,averageCycle:a,shortestCycle:o,longestCycle:s,cycleVariation:c,durations:l,averageDuration:u,sortedSymptoms:d,monthlySymptomData:f,latestCycle:p,previousCycle:m,latestDifference:h,previousDifference:g}=D(),_=``;_=p===null?`
      <p>
        Record at least two period start dates
        to generate historical comparisons.
      </p>
    `:`

      <div class="comparison-grid">

        <div>
          <small>Latest interval</small>
          <h2>${p} days</h2>
        </div>

        <div>
          <small>Recorded average</small>
          <h2>${a} days</h2>
        </div>

        <div>
          <small>Previous interval</small>

          <h2>
            ${m===null?`--`:m+` days`}
          </h2>
        </div>

      </div>

      <p>
        ${h>0?`The latest interval was ${h} days longer than your recorded average.`:h<0?`The latest interval was ${Math.abs(h)} days shorter than your recorded average.`:`The latest interval matched your recorded average.`}
      </p>

      ${g===null?``:`<p>
              Compared with the previous interval,
              the latest interval changed by
              ${Math.abs(g)} days
              (${g>0?`longer`:g<0?`shorter`:`unchanged`}).
            </p>`}

    `;let v=``;v=f.length===0?`
      <p class="chart-empty">
        No monthly symptom information available yet.
      </p>
    `:f.map(([e,t])=>{let n=A(e+`-01`).toLocaleDateString(`en-GB`,{month:`long`,year:`numeric`,timeZone:`UTC`}),r=Object.values(t).reduce((e,t)=>e+t,0),i=Object.entries(t).sort((e,t)=>t[1]-e[1]).slice(0,3);return`

          <article class="period-record monthly-record">

            <h3>${N(n)}</h3>

            <p>
              Recorded symptom occurrences:
              <strong>${r}</strong>
            </p>

            <p>
              ${i.length?i.map(([e,t])=>`${N(e)} (${t})`).join(` · `):`No symptoms recorded`}
            </p>

          </article>

        `}).join(``);let y=``;y=i.length===0?`
      <p class="chart-empty">
        At least two period start dates are needed
        to display cycle history.
      </p>
    `:`

      <div class="table-scroll">

        <table class="insights-table">

          <thead>

            <tr>
              <th>Cycle</th>
              <th>Start date</th>
              <th>Next start</th>
              <th>Interval</th>
            </tr>

          </thead>

          <tbody>

            ${i.map((e,t)=>`

              <tr>

                <td>${t+1}</td>

                <td>${j(e.startDate)}</td>

                <td>${j(e.nextStartDate)}</td>

                <td>
                  <strong>${e.length} days</strong>
                </td>

              </tr>

            `).join(``)}

          </tbody>

        </table>

      </div>

    `,e.innerHTML=`

    <header class="page-header">

      <div>

        <h1>Insights</h1>

        <p>
          Explore patterns in your recorded information.
        </p>

      </div>

    </header>

    <section class="insights-section">

      <h2>Cycle Overview</h2>

      <div class="insights-grid">

        <div class="insight-card">
          <h3>Average Cycle</h3>

          <p class="insight-number">
            ${a===null?`--`:a+` days`}
          </p>
        </div>

        <div class="insight-card">
          <h3>Average Period</h3>

          <p class="insight-number">
            ${u===null?`--`:u+` days`}
          </p>
        </div>

        <div class="insight-card">
          <h3>Shortest Cycle</h3>

          <p class="insight-number">
            ${o===null?`--`:o+` days`}
          </p>
        </div>

        <div class="insight-card">
          <h3>Longest Cycle</h3>

          <p class="insight-number">
            ${s===null?`--`:s+` days`}
          </p>
        </div>

        <div class="insight-card">
          <h3>Cycle Variation</h3>

          <p class="insight-number">
            ${c===null?`--`:c+` days`}
          </p>

          <small>
            Difference between shortest and longest
          </small>
        </div>

        <div class="insight-card">
          <h3>Completed Periods</h3>

          <p class="insight-number">
            ${r.length}
          </p>
        </div>

      </div>

    </section>

    <section class="insights-section">

      <h2>Historical Comparison</h2>

      <div class="insight-card">

        <h3>Latest Cycle Comparison</h3>

        ${_}

      </div>

    </section>

    <section class="insights-section">

      <h2>Cycle History</h2>

      <div class="insight-card chart-card">

        <div id="cycle-chart"></div>

      </div>

    </section>

    <section class="insights-section">

      <h2>Period Duration History</h2>

      <div class="insight-card chart-card">

        <div id="duration-chart"></div>

      </div>

    </section>

    <section class="insights-section">

      <h2>Symptom Frequency</h2>

      <div class="insight-card chart-card">

        <div id="symptom-chart"></div>

      </div>

    </section>

    <section class="insights-section">

      <h2>Monthly Symptom Overview</h2>

      <div id="monthly-symptoms">

        ${v}

      </div>

    </section>

    <section class="insights-section">

      <h2>Detailed Cycle Records</h2>

      <div class="insight-card">

        ${y}

      </div>

    </section>

    <section class="insights-section">

      <h2>Data Overview</h2>

      <div class="insights-grid">

        <div class="insight-card">
          <h3>Recorded Start Dates</h3>

          <p class="insight-number">
            ${n.length}
          </p>
        </div>

        <div class="insight-card">
          <h3>Cycle Intervals</h3>

          <p class="insight-number">
            ${i.length}
          </p>
        </div>

        <div class="insight-card">
          <h3>Completed Durations</h3>

          <p class="insight-number">
            ${l.length}
          </p>
        </div>

        <div class="insight-card">
          <h3>Daily Entries</h3>

          <p class="insight-number">
            ${t.length}
          </p>
        </div>

      </div>

    </section>

    <section class="insights-section">

      <div class="welcome-card">

        <h2>Understanding your insights</h2>

        <p>
          These insights describe your recorded history.
          They do not diagnose medical conditions or
          guarantee future cycle dates.
        </p>

        <p>
          The quality of historical comparisons depends
          on the amount and accuracy of recorded data.
        </p>

      </div>

    </section>

  `,function(e){let t=document.querySelector(`#cycle-chart`);if(!t)return;if(e.length===0){t.innerHTML=`
      <p class="chart-empty">
        Record at least two period start dates
        to display your cycle history.
      </p>
    `;return}let n=e.map(e=>e.length),r=Math.max(650,n.length*85),i=Math.min(...n)-5,a=Math.max(...n)+5,o=Math.max(1,a-i),s=r-50-30,c=n.map((e,t)=>({x:n.length===1?r/2:50+t/(n.length-1)*s,y:30+(a-e)/o*220,value:e})),l=``;for(let e=0;e<=4;e++){let t=30+e/4*220,n=Math.round(a-e/4*o);l+=`

      <line
        x1="50"
        y1="${t}"
        x2="${r-30}"
        y2="${t}"
        class="chart-grid-line"
      />

      <text
        x="40"
        y="${t+4}"
        text-anchor="end"
        class="chart-axis-label"
      >
        ${n}
      </text>

    `}let u=c.map(e=>`${e.x},${e.y}`).join(` `),d=c.map((e,t)=>`

      <circle
        cx="${e.x}"
        cy="${e.y}"
        r="5"
        class="chart-point"
      />

      <text
        x="${e.x}"
        y="${e.y-12}"
        text-anchor="middle"
        class="chart-value-label"
      >
        ${e.value}
      </text>

      <text
        x="${e.x}"
        y="285"
        text-anchor="middle"
        class="chart-axis-label"
      >
        ${t+1}
      </text>

    `).join(``);t.innerHTML=`

    <div class="chart-scroll">

      <svg
        viewBox="0 0 ${r} 300"
        class="insight-svg"
        role="img"
        aria-label="Historical cycle interval chart"
      >

        ${l}

        <polyline
          points="${u}"
          class="chart-line"
        />

        ${d}

      </svg>

    </div>

    <p class="chart-caption">
      Each point represents an interval between
      two consecutive period start dates.
    </p>

  `}(i),function(e){let t=document.querySelector(`#duration-chart`);if(!t)return;if(e.length===0){t.innerHTML=`
      <p class="chart-empty">
        No completed periods available yet.
      </p>
    `;return}let n=Math.max(150,e.length*48+35),r=Math.max(...e.map(e=>e.duration),1);t.innerHTML=`

    <div class="chart-scroll">

      <svg
        viewBox="0 0 750 ${n}"
        class="insight-svg"
        role="img"
        aria-label="Period duration history chart"
      >

        ${e.map((e,t)=>{let n=20+t*48,i=e.duration/r*480;return`

      <text
        x="130"
        y="${n+17}"
        text-anchor="end"
        class="chart-axis-label"
      >
        ${N(j(e.startDate))}
      </text>

      <rect
        x="145"
        y="${n}"
        width="${i}"
        height="25"
        rx="5"
        class="chart-bar"
      />

      <text
        x="${145+i+8}"
        y="${n+17}"
        class="chart-value-label"
      >
        ${e.duration} days
      </text>

    `}).join(``)}

      </svg>

    </div>

  `}(l),function(e){let t=document.querySelector(`#symptom-chart`);if(!t)return;if(e.length===0){t.innerHTML=`
      <p class="chart-empty">
        No symptom information available yet.
      </p>
    `;return}let n=e[0][1];t.innerHTML=e.map(([e,t])=>{let r=t/n*100;return`

        <div class="symptom-stat">

          <div class="symptom-stat-header">

            <span>${N(e)}</span>

            <strong>
              ${t} ${t===1?`entry`:`entries`}
            </strong>

          </div>

          <div class="insight-progress">

            <div
              class="insight-progress-fill"
              style="width: ${r}%"
            ></div>

          </div>

        </div>

      `}).join(``)}(d)}():function(e){let t=document.querySelector(`#page-content`);t.innerHTML=`

    <header class="page-header">

      <div>
        <h1>${{settings:`Settings`}[e]||`Coming Soon`}</h1>
        <p>This section is currently under development.</p>
      </div>

    </header>

    <div class="welcome-card">

      <h2>Coming soon</h2>

      <p>This section is currently under development.</p>

    </div>

  `}(n)})}),async function(){try{n=await u(),e=await f(o),t=await f(s),b(),E(),h(),console.log(`Luna database initialized successfully.`)}catch(e){console.error(`Luna initialization failed:`,e),document.querySelector(`#page-content`).innerHTML=`

      <div class="welcome-card">

        <h2>Database initialization failed</h2>

        <p>Unable to load Luna's local database.</p>

        <p>Please check the browser console for details.</p>

      </div>

    `}}();