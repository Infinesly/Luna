import './style.css'

document.documentElement.lang = 'en-GB'

// ==================================================
// APPLICATION DATA
// ==================================================

let periods = []
let dailyLogs = []
let db

let selectedStartDate = null
let selectedEndDate = null
let editingLogId = null

const DB_NAME = 'LunaDatabase'
const DB_VERSION = 2
const PERIOD_STORE = 'periods'
const DAILY_LOG_STORE = 'dailyLogs'

let currentMonth = new Date(
  new Date().getFullYear(),
  new Date().getMonth(),
  1
)

const SYMPTOMS = [
  'Cramps',
  'Headache',
  'Bloating',
  'Fatigue',
  'Mood changes',
  'Back pain',
  'Acne',
  'Breast tenderness',
  'Nausea',
  'Other'
]

// ==================================================
// DATABASE INITIALIZATION
// ==================================================

function openDatabase() {
  return new Promise((resolve, reject) => {
    const request = indexedDB.open(DB_NAME, DB_VERSION)

    request.onupgradeneeded = event => {
      const database = event.target.result

      if (!database.objectStoreNames.contains(PERIOD_STORE)) {
        database.createObjectStore(PERIOD_STORE, { keyPath: 'id' })
      }

      if (!database.objectStoreNames.contains(DAILY_LOG_STORE)) {
        database.createObjectStore(DAILY_LOG_STORE, { keyPath: 'id' })
      }
    }

    request.onsuccess = event => {
      const database = event.target.result
      database.onversionchange = () => database.close()
      resolve(database)
    }

    request.onerror = () => reject(request.error)
  })
}

// ==================================================
// DATABASE HELPERS
// ==================================================

function saveRecord(storeName, record) {
  return new Promise((resolve, reject) => {
    const transaction = db.transaction(storeName, 'readwrite')

    transaction.objectStore(storeName).put(record)

    transaction.oncomplete = () => resolve()
    transaction.onerror = () => reject(transaction.error)
    transaction.onabort = () => reject(transaction.error)
  })
}

function getAllRecords(storeName) {
  return new Promise((resolve, reject) => {
    const transaction = db.transaction(storeName, 'readonly')
    const request = transaction.objectStore(storeName).getAll()

    request.onsuccess = () => resolve(request.result)
    request.onerror = () => reject(request.error)
  })
}

function deleteRecord(storeName, id) {
  return new Promise((resolve, reject) => {
    const transaction = db.transaction(storeName, 'readwrite')

    transaction.objectStore(storeName).delete(id)

    transaction.oncomplete = () => resolve()
    transaction.onerror = () => reject(transaction.error)
    transaction.onabort = () => reject(transaction.error)
  })
}

// ==================================================
// APPLICATION LAYOUT
// ==================================================

document.querySelector('#app').innerHTML = `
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
`

// ==================================================
// NAVIGATION
// ==================================================

const navigationButtons = document.querySelectorAll('.nav-button')

navigationButtons.forEach(button => {

  button.addEventListener('click', () => {

    navigationButtons.forEach(item =>
      item.classList.remove('active')
    )

    button.classList.add('active')

    const page = button.dataset.page

    if (page === 'dashboard') showDashboard()
    else if (page === 'calendar') showCalendar()
    else if (page === 'daily-log') showDailyLog()
    else if (page === 'insights') showInsights()
    else showPlaceholder(page)

  })

})

// ==================================================
// DASHBOARD
// ==================================================

function showDashboard() {

  const pageContent = document.querySelector('#page-content')
  const insights = calculateInsights()

  pageContent.innerHTML = `

    <header class="page-header">

      <div>
        <h1>Welcome to Luna</h1>
        <p>Your personal cycle tracking space.</p>
      </div>

    </header>

    <section class="dashboard-grid">

      <div class="card">
        <h3>Recorded Periods</h3>
        <p class="card-number">${periods.length}</p>
        <p>Total recorded periods</p>
      </div>

      <div class="card">
        <h3>Daily Logs</h3>
        <p class="card-number">${dailyLogs.length}</p>
        <p>Days with saved entries</p>
      </div>

      <div class="card">
        <h3>Average Cycle</h3>

        <p class="card-number">
          ${insights.averageCycle !== null
            ? insights.averageCycle + ' days'
            : '--'}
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

  `

  document.querySelector('#open-calendar').addEventListener(
    'click',
    () => document.querySelector('[data-page="calendar"]').click()
  )

  document.querySelector('#open-daily-log').addEventListener(
    'click',
    () => document.querySelector('[data-page="daily-log"]').click()
  )

  document.querySelector('#open-insights').addEventListener(
    'click',
    () => document.querySelector('[data-page="insights"]').click()
  )
}

// ==================================================
// CALENDAR PAGE
// ==================================================

function showCalendar() {

  const pageContent = document.querySelector('#page-content')

  pageContent.innerHTML = `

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

  `

  document.querySelector('#previous-month').addEventListener(
    'click',
    () => {
      currentMonth.setMonth(currentMonth.getMonth() - 1)
      renderCalendar()
    }
  )

  document.querySelector('#next-month').addEventListener(
    'click',
    () => {
      currentMonth.setMonth(currentMonth.getMonth() + 1)
      renderCalendar()
    }
  )

  document.querySelector('#save-period').addEventListener(
    'click',
    savePeriod
  )

  document.querySelector('#period-start').addEventListener(
    'change',
    event => {
      selectedStartDate = event.target.value || null
      renderCalendar()
    }
  )

  document.querySelector('#period-end').addEventListener(
    'change',
    event => {
      selectedEndDate = event.target.value || null
      renderCalendar()
    }
  )

  renderCalendar()
  renderPeriodHistory()
}

// ==================================================
// RENDER CALENDAR
// ==================================================

function renderCalendar() {

  const grid = document.querySelector('#calendar-grid')
  const monthYear = document.querySelector('#month-year')

  if (!grid || !monthYear) return

  const year = currentMonth.getFullYear()
  const month = currentMonth.getMonth()

  const firstDay = new Date(year, month, 1).getDay()
  const daysInMonth = new Date(year, month + 1, 0).getDate()

  monthYear.textContent = currentMonth.toLocaleDateString(
    'en-GB',
    {
      month: 'long',
      year: 'numeric'
    }
  )

  grid.innerHTML = ''

  const weekdays = [
    'Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'
  ]

  weekdays.forEach(day => {

    const weekday = document.createElement('div')

    weekday.className = 'weekday'
    weekday.textContent = day

    grid.appendChild(weekday)

  })

  for (let i = 0; i < firstDay; i++) {

    const empty = document.createElement('div')

    empty.className = 'calendar-empty'

    grid.appendChild(empty)

  }

  const today = getDateKey(new Date())

  for (let day = 1; day <= daysInMonth; day++) {

    const date = new Date(year, month, day)
    const dateKey = getDateKey(date)

    const button = document.createElement('button')

    button.className = 'calendar-day'
    button.textContent = day

    const isPeriodDate = periods.some(period => {

      const effectiveEndDate = period.endDate || today

      return dateKey >= period.startDate &&
        dateKey <= effectiveEndDate

    })

    if (isPeriodDate) {
      button.classList.add('period-day')
    }

    if (dateKey === today) {
      button.classList.add('today')
    }

    if (
      dateKey === selectedStartDate ||
      dateKey === selectedEndDate
    ) {
      button.classList.add('selected-date')
    }

    button.addEventListener('click', () => {

      if (
        dateKey === selectedStartDate ||
        dateKey === selectedEndDate
      ) {

        selectedStartDate = null
        selectedEndDate = null

      } else if (!selectedStartDate || selectedEndDate) {

        selectedStartDate = dateKey
        selectedEndDate = null

      } else if (dateKey < selectedStartDate) {

        selectedEndDate = selectedStartDate
        selectedStartDate = dateKey

      } else {

        selectedEndDate = dateKey

      }

      document.querySelector('#period-start').value =
        selectedStartDate || ''

      document.querySelector('#period-end').value =
        selectedEndDate || ''

      document.querySelector('#date-status').textContent = ''

      renderCalendar()

    })

    grid.appendChild(button)

  }
}

// ==================================================
// PERIOD VALIDATION
// ==================================================

function hasPeriodOverlap(startDate, endDate, excludedId = null) {

  const effectiveNewEnd = endDate || '9999-12-31'

  return periods.some(period => {

    if (period.id === excludedId) return false

    const effectiveExistingEnd =
      period.endDate || '9999-12-31'

    return startDate <= effectiveExistingEnd &&
      effectiveNewEnd >= period.startDate

  })
}

// ==================================================
// SAVE PERIOD
// ==================================================

async function savePeriod() {

  const startDate = document.querySelector('#period-start').value
  const endDate = document.querySelector('#period-end').value

  const startTimeInput =
    document.querySelector('#period-start-time')

  const endTimeInput =
    document.querySelector('#period-end-time')

  const startTime = startTimeInput.value || null
  const endTime = endTimeInput.value || null

  const status = document.querySelector('#date-status')

  if (!startDate) {
    status.textContent = 'Please select a starting date.'
    return
  }

  if (endDate && endDate < startDate) {
    status.textContent = 'End date cannot be before start date.'
    return
  }

  if (
    endDate &&
    endDate === startDate &&
    startTime &&
    endTime &&
    endTime < startTime
  ) {
    status.textContent =
      'End time cannot be before start time on the same date.'
    return
  }

  if (!endDate && endTime) {
    status.textContent =
      'Please select an end date before entering an end time.'
    return
  }

  if (hasPeriodOverlap(startDate, endDate)) {
    status.textContent =
      'These dates overlap with an existing period.'
    return
  }

  if (!startTime) {

    const wantsTime = confirm(
      'Would you like to add the period start time?'
    )

    if (wantsTime) {
      status.textContent =
        'Please enter the start time, then select Save Period again.'

      startTimeInput.focus()
      return
    }

  }

  if (endDate && !endTime) {

    const wantsEndTime = confirm(
      'Would you like to add the period end time?'
    )

    if (wantsEndTime) {
      status.textContent =
        'Please enter the end time, then select Save Period again.'

      endTimeInput.focus()
      return
    }

  }

  const newPeriod = {
    id: crypto.randomUUID(),
    startDate,
    startTime,
    endDate: endDate || null,
    endTime: endDate ? endTime : null
  }

  try {

    await saveRecord(PERIOD_STORE, newPeriod)

    periods.push(newPeriod)
    sortPeriods()

    status.textContent = endDate
      ? 'Period successfully recorded.'
      : 'Period started successfully. You can add the end date later.'

    selectedStartDate = null
    selectedEndDate = null

    document.querySelector('#period-start').value = ''
    document.querySelector('#period-end').value = ''

    startTimeInput.value = ''
    endTimeInput.value = ''

    renderCalendar()
    renderPeriodHistory()

  } catch (error) {

    console.error('Database save failed:', error)

    status.textContent =
      'Unable to save period. Please try again.'

  }
}

// ==================================================
// UPDATE PERIOD END DATE
// ==================================================

async function updatePeriodEndDate(period) {

  const input = document.querySelector(`#end-date-${period.id}`)
  const timeInput = document.querySelector(`#end-time-${period.id}`)
  const status = document.querySelector(`#end-status-${period.id}`)

  const endDate = input.value
  const endTime = timeInput.value || null

  if (!endDate) {
    status.textContent = 'Please select an ending date.'
    return
  }

  if (endDate < period.startDate) {
    status.textContent = 'End date cannot be before start date.'
    return
  }

  if (
    endDate === period.startDate &&
    period.startTime &&
    endTime &&
    endTime < period.startTime
  ) {
    status.textContent =
      'End time cannot be before start time on the same date.'
    return
  }

  if (hasPeriodOverlap(period.startDate, endDate, period.id)) {
    status.textContent =
      'These dates overlap with another period.'
    return
  }

  if (!endTime) {

    const wantsTime = confirm(
      'Would you like to add the period end time?'
    )

    if (wantsTime) {
      status.textContent =
        'Please enter the end time, then save again.'

      timeInput.focus()
      return
    }

  }

  const updatedPeriod = {
    ...period,
    endDate,
    endTime
  }

  try {

    await saveRecord(PERIOD_STORE, updatedPeriod)

    periods = periods.map(item =>
      item.id === period.id ? updatedPeriod : item
    )

    sortPeriods()

    renderCalendar()
    renderPeriodHistory()

  } catch (error) {

    console.error('End date update failed:', error)

    status.textContent =
      'Unable to update the end date.'

  }
}

// ==================================================
// PERIOD HISTORY
// ==================================================

function sortPeriods() {
  periods.sort((a, b) =>
    a.startDate.localeCompare(b.startDate)
  )
}

function renderPeriodHistory() {

  const history = document.querySelector('#period-history')

  if (!history) return

  history.innerHTML = ''

  if (periods.length === 0) {
    history.innerHTML = '<p>No periods recorded yet.</p>'
    return
  }

  periods.forEach(period => {

    const item = document.createElement('div')
    item.className = 'period-record'

    const details = document.createElement('div')
    const dates = document.createElement('span')

    const dateRange = period.endDate
      ? `${formatDate(period.startDate)} → ${formatDate(period.endDate)}`
      : `${formatDate(period.startDate)} → Ongoing`

    const startTimeText = period.startTime
      ? ` | Started at ${formatTime(period.startTime)}`
      : ''

    const endTimeText = period.endTime
      ? ` | Ended at ${formatTime(period.endTime)}`
      : ''

    dates.textContent =
      dateRange + startTimeText + endTimeText

    details.appendChild(dates)
    item.appendChild(details)

    if (!period.endDate) {

      const editor = document.createElement('div')
      editor.className = 'period-end-editor'

      const endDateInput = document.createElement('input')

      endDateInput.type = 'date'
      endDateInput.id = `end-date-${period.id}`
      endDateInput.min = period.startDate
      endDateInput.lang = 'en-GB'
      endDateInput.setAttribute(
        'aria-label',
        'Period end date'
      )

      const endTimeInput = document.createElement('input')

      endTimeInput.type = 'time'
      endTimeInput.id = `end-time-${period.id}`
      endTimeInput.setAttribute(
        'aria-label',
        'Period end time'
      )

      const updateButton = document.createElement('button')

      updateButton.textContent = 'Save End Date & Time'
      updateButton.className = 'primary-button'

      updateButton.addEventListener('click', () => {
        updatePeriodEndDate(period)
      })

      const status = document.createElement('p')

      status.id = `end-status-${period.id}`
      status.className = 'status-message'

      editor.append(
        endDateInput,
        endTimeInput,
        updateButton,
        status
      )

      item.appendChild(editor)

    }

    const deleteButton = document.createElement('button')

    deleteButton.textContent = 'Delete'
    deleteButton.className = 'delete-button'

    deleteButton.addEventListener('click', async () => {

      if (!confirm('Delete this period record?')) return

      try {

        await deleteRecord(PERIOD_STORE, period.id)

        periods = periods.filter(p => p.id !== period.id)

        renderCalendar()
        renderPeriodHistory()

      } catch (error) {

        console.error('Database deletion failed:', error)

        alert('Unable to delete this record. Please try again.')

      }

    })

    item.appendChild(deleteButton)
    history.appendChild(item)

  })
}

// ==================================================
// DAILY LOG PAGE
// ==================================================

function showDailyLog() {

  const pageContent = document.querySelector('#page-content')
  const today = getDateKey(new Date())

  pageContent.innerHTML = `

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
          value="${today}"
          max="${today}"
          lang="en-GB"
        >

      </div>

      <div class="date-field">

        <p><strong>Symptoms</strong></p>

        <div class="symptom-grid" id="symptom-options">

          ${SYMPTOMS.map(symptom => `

            <label class="symptom-option">

              <input
                type="checkbox"
                value="${escapeHTML(symptom)}"
              >

              <span>${escapeHTML(symptom)}</span>

            </label>

          `).join('')}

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

  `

  document.querySelector('#save-daily-log').addEventListener(
    'click',
    saveDailyLog
  )

  document.querySelector('#cancel-log-edit').addEventListener(
    'click',
    resetDailyLogForm
  )

  renderDailyLogHistory()
}

// ==================================================
// SAVE DAILY LOG
// ==================================================

async function saveDailyLog() {

  const date = document.querySelector('#log-date').value
  const severity = document.querySelector('#symptom-severity').value
  const notes = document.querySelector('#daily-notes').value.trim()

  const status = document.querySelector('#log-status')

  if (!date) {
    status.textContent = 'Please select a date.'
    return
  }

  if (date > getDateKey(new Date())) {
    status.textContent =
      'A daily log cannot be dated in the future.'
    return
  }

  const symptoms = [
    ...document.querySelectorAll('#symptom-options input:checked')
  ].map(input => input.value)

  const existingLog = dailyLogs.find(log => log.date === date)

  if (existingLog && existingLog.id !== editingLogId) {

    status.textContent =
      'A log already exists for this date. Choose Edit to update it.'

    return
  }

  const log = {
    id: editingLogId || date,
    date,
    symptoms,
    severity,
    notes,
    updatedAt: new Date().toISOString()
  }

  try {

    await saveRecord(DAILY_LOG_STORE, log)

    if (editingLogId) {

      dailyLogs = dailyLogs.map(item =>
        item.id === editingLogId ? log : item
      )

    } else {

      dailyLogs.push(log)

    }

    sortDailyLogs()

    resetDailyLogForm()
    renderDailyLogHistory()

    status.textContent = 'Daily log saved successfully.'

  } catch (error) {

    console.error('Daily log save failed:', error)

    status.textContent =
      'Unable to save the daily log. Please try again.'

  }
}

// ==================================================
// DAILY LOG HISTORY
// ==================================================

function renderDailyLogHistory() {

  const history = document.querySelector('#daily-log-history')

  if (!history) return

  history.innerHTML = ''

  if (dailyLogs.length === 0) {
    history.innerHTML = '<p>No daily logs saved yet.</p>'
    return
  }

  dailyLogs.forEach(log => {

    const card = document.createElement('article')
    card.className = 'period-record'

    const title = document.createElement('h3')

    title.textContent = formatDate(log.date)

    card.appendChild(title)

    const symptoms = document.createElement('p')

    symptoms.textContent = log.symptoms.length
      ? `Symptoms: ${log.symptoms.join(', ')}`
      : 'Symptoms: None recorded'

    card.appendChild(symptoms)

    const severity = document.createElement('p')

    severity.textContent =
      `Intensity: ${log.severity || 'Not specified'}`

    card.appendChild(severity)

    if (log.notes) {

      const notes = document.createElement('p')

      notes.textContent = `Notes: ${log.notes}`

      card.appendChild(notes)

    }

    const editButton = document.createElement('button')

    editButton.className = 'primary-button'
    editButton.textContent = 'Edit'

    editButton.addEventListener('click', () => {
      loadDailyLogForEditing(log)
    })

    card.appendChild(editButton)

    const deleteButton = document.createElement('button')

    deleteButton.className = 'delete-button'
    deleteButton.textContent = 'Delete'

    deleteButton.addEventListener('click', () => {
      removeDailyLog(log.id)
    })

    card.appendChild(deleteButton)

    history.appendChild(card)

  })
}

// ==================================================
// EDIT DAILY LOG
// ==================================================

function loadDailyLogForEditing(log) {

  editingLogId = log.id

  document.querySelector('#daily-log-form-title').textContent =
    'Edit Daily Entry'

  document.querySelector('#log-date').value = log.date

  document.querySelector('#symptom-severity').value =
    log.severity || ''

  document.querySelector('#daily-notes').value =
    log.notes || ''

  document.querySelectorAll(
    '#symptom-options input'
  ).forEach(input => {

    input.checked = (log.symptoms || []).includes(input.value)

  })

  document.querySelector('#save-daily-log').textContent =
    'Update Daily Log'

  document.querySelector('#cancel-log-edit').hidden = false

  document.querySelector('#log-status').textContent = ''

  document.querySelector(
    '#daily-log-form-title'
  ).scrollIntoView({
    behavior: 'smooth'
  })
}

// ==================================================
// RESET DAILY LOG FORM
// ==================================================

function resetDailyLogForm() {

  editingLogId = null

  const formTitle =
    document.querySelector('#daily-log-form-title')

  if (!formTitle) return

  formTitle.textContent = 'Add a Daily Entry'

  document.querySelector('#log-date').value =
    getDateKey(new Date())

  document.querySelector('#symptom-severity').value = ''
  document.querySelector('#daily-notes').value = ''

  document.querySelectorAll(
    '#symptom-options input'
  ).forEach(input => {
    input.checked = false
  })

  document.querySelector('#save-daily-log').textContent =
    'Save Daily Log'

  document.querySelector('#cancel-log-edit').hidden = true

  document.querySelector('#log-status').textContent = ''
}

// ==================================================
// DELETE DAILY LOG
// ==================================================

async function removeDailyLog(id) {

  if (!confirm('Delete this daily log? This cannot be undone.')) {
    return
  }

  try {

    await deleteRecord(DAILY_LOG_STORE, id)

    dailyLogs = dailyLogs.filter(log => log.id !== id)

    renderDailyLogHistory()

  } catch (error) {

    console.error('Daily log deletion failed:', error)

    alert('Unable to delete this daily log. Please try again.')

  }
}

function sortDailyLogs() {
  dailyLogs.sort((a, b) => b.date.localeCompare(a.date))
}

// ==================================================
// STAGE 2.1: ADVANCED INSIGHTS
// ==================================================

// ==================================================
// INSIGHTS DATA CALCULATIONS
// ==================================================

function calculateInsights() {

  const sortedPeriods = [...periods]
    .filter(period => isValidDateKey(period.startDate))
    .sort((a, b) => a.startDate.localeCompare(b.startDate))

  const completedPeriods = sortedPeriods.filter(period =>
    isValidDateKey(period.endDate) &&
    period.endDate >= period.startDate
  )

  // ----------------------------------------------
  // CYCLE INTERVALS
  // ----------------------------------------------

  const cycleLengths = []

  for (let i = 1; i < sortedPeriods.length; i++) {

    const previousDate = parseDate(
      sortedPeriods[i - 1].startDate
    )

    const currentDate = parseDate(
      sortedPeriods[i].startDate
    )

    const difference = Math.round(
      (currentDate - previousDate) / 86400000
    )

    if (difference > 0) {

      cycleLengths.push({

        length: difference,

        startDate: sortedPeriods[i - 1].startDate,

        nextStartDate: sortedPeriods[i].startDate

      })

    }

  }

  const cycleValues = cycleLengths.map(item => item.length)

  const averageCycle = cycleValues.length
    ? Math.round(
        cycleValues.reduce((sum, value) => sum + value, 0) /
        cycleValues.length
      )
    : null

  const shortestCycle = cycleValues.length
    ? Math.min(...cycleValues)
    : null

  const longestCycle = cycleValues.length
    ? Math.max(...cycleValues)
    : null

  const cycleVariation = cycleValues.length >= 2
    ? longestCycle - shortestCycle
    : null

  // ----------------------------------------------
  // PERIOD DURATIONS
  // ----------------------------------------------

  const durations = completedPeriods.map(period => {

    const start = parseDate(period.startDate)
    const end = parseDate(period.endDate)

    const duration = Math.round(
      (end - start) / 86400000
    ) + 1

    return {
      duration,
      startDate: period.startDate,
      endDate: period.endDate
    }

  }).filter(item => item.duration > 0)

  const durationValues = durations.map(item => item.duration)

  const averageDuration = durationValues.length
    ? (
        durationValues.reduce((sum, value) => sum + value, 0) /
        durationValues.length
      ).toFixed(1)
    : null

  // ----------------------------------------------
  // SYMPTOM FREQUENCY
  // ----------------------------------------------

  const symptomCounts = {}

  dailyLogs.forEach(log => {

    ;(log.symptoms || []).forEach(symptom => {

      symptomCounts[symptom] =
        (symptomCounts[symptom] || 0) + 1

    })

  })

  const sortedSymptoms = Object.entries(symptomCounts)
    .sort((a, b) => b[1] - a[1])

  // ----------------------------------------------
  // MONTHLY SYMPTOM OVERVIEW
  // ----------------------------------------------

  const monthlySymptoms = {}

  dailyLogs.forEach(log => {

    if (!isValidDateKey(log.date)) return

    const monthKey = log.date.substring(0, 7)

    if (!monthlySymptoms[monthKey]) {
      monthlySymptoms[monthKey] = {}
    }

    ;(log.symptoms || []).forEach(symptom => {

      monthlySymptoms[monthKey][symptom] =
        (monthlySymptoms[monthKey][symptom] || 0) + 1

    })

  })

  const monthlySymptomData = Object.entries(monthlySymptoms)
    .sort((a, b) => a[0].localeCompare(b[0]))

  // ----------------------------------------------
  // HISTORICAL COMPARISON
  // ----------------------------------------------

  const latestCycle = cycleValues.length
    ? cycleValues[cycleValues.length - 1]
    : null

  const previousCycle = cycleValues.length >= 2
    ? cycleValues[cycleValues.length - 2]
    : null

  const latestDifference =
    latestCycle !== null && averageCycle !== null
      ? latestCycle - averageCycle
      : null

  const previousDifference =
    latestCycle !== null && previousCycle !== null
      ? latestCycle - previousCycle
      : null

  return {

    sortedPeriods,
    completedPeriods,

    cycleLengths,
    cycleValues,

    averageCycle,
    shortestCycle,
    longestCycle,
    cycleVariation,

    durations,
    durationValues,
    averageDuration,

    symptomCounts,
    sortedSymptoms,

    monthlySymptomData,

    latestCycle,
    previousCycle,
    latestDifference,
    previousDifference

  }

}

// ==================================================
// INSIGHTS PAGE
// ==================================================

function showInsights() {

  const pageContent = document.querySelector('#page-content')

  const data = calculateInsights()

  const {
    sortedPeriods,
    completedPeriods,

    cycleLengths,
    averageCycle,
    shortestCycle,
    longestCycle,
    cycleVariation,

    durations,
    averageDuration,

    sortedSymptoms,
    monthlySymptomData,

    latestCycle,
    previousCycle,
    latestDifference,
    previousDifference

  } = data

  // ----------------------------------------------
  // COMPARISON
  // ----------------------------------------------

  let comparisonHTML = ''

  if (latestCycle !== null) {

    comparisonHTML = `

      <div class="comparison-grid">

        <div>
          <small>Latest interval</small>
          <h2>${latestCycle} days</h2>
        </div>

        <div>
          <small>Recorded average</small>
          <h2>${averageCycle} days</h2>
        </div>

        <div>
          <small>Previous interval</small>

          <h2>
            ${previousCycle !== null
              ? previousCycle + ' days'
              : '--'}
          </h2>
        </div>

      </div>

      <p>
        ${
          latestDifference > 0
            ? `The latest interval was ${latestDifference} days longer than your recorded average.`
            : latestDifference < 0
              ? `The latest interval was ${Math.abs(latestDifference)} days shorter than your recorded average.`
              : 'The latest interval matched your recorded average.'
        }
      </p>

      ${
        previousDifference !== null
          ? `<p>
              Compared with the previous interval,
              the latest interval changed by
              ${Math.abs(previousDifference)} days
              (${previousDifference > 0
                ? 'longer'
                : previousDifference < 0
                  ? 'shorter'
                  : 'unchanged'}).
            </p>`
          : ''
      }

    `

  } else {

    comparisonHTML = `
      <p>
        Record at least two period start dates
        to generate historical comparisons.
      </p>
    `

  }

  // ----------------------------------------------
  // MONTHLY SYMPTOMS
  // ----------------------------------------------

  let monthlyHTML = ''

  if (monthlySymptomData.length === 0) {

    monthlyHTML = `
      <p class="chart-empty">
        No monthly symptom information available yet.
      </p>
    `

  } else {

    monthlyHTML = monthlySymptomData.map(
      ([month, symptoms]) => {

        const date = parseDate(month + '-01')

        const monthName = date.toLocaleDateString(
          'en-GB',
          {
            month: 'long',
            year: 'numeric',
            timeZone: 'UTC'
          }
        )

        const totalEntries = Object.values(symptoms)
          .reduce((sum, value) => sum + value, 0)

        const topSymptoms = Object.entries(symptoms)
          .sort((a, b) => b[1] - a[1])
          .slice(0, 3)

        return `

          <article class="period-record monthly-record">

            <h3>${escapeHTML(monthName)}</h3>

            <p>
              Recorded symptom occurrences:
              <strong>${totalEntries}</strong>
            </p>

            <p>
              ${
                topSymptoms.length
                  ? topSymptoms.map(
                      ([name, count]) =>
                        `${escapeHTML(name)} (${count})`
                    ).join(' · ')
                  : 'No symptoms recorded'
              }
            </p>

          </article>

        `

      }
    ).join('')

  }

  // ----------------------------------------------
  // CYCLE HISTORY TABLE
  // ----------------------------------------------

  let cycleTableHTML = ''

  if (cycleLengths.length === 0) {

    cycleTableHTML = `
      <p class="chart-empty">
        At least two period start dates are needed
        to display cycle history.
      </p>
    `

  } else {

    cycleTableHTML = `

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

            ${cycleLengths.map((item, index) => `

              <tr>

                <td>${index + 1}</td>

                <td>${formatDate(item.startDate)}</td>

                <td>${formatDate(item.nextStartDate)}</td>

                <td>
                  <strong>${item.length} days</strong>
                </td>

              </tr>

            `).join('')}

          </tbody>

        </table>

      </div>

    `

  }

  // ----------------------------------------------
  // PAGE CONTENT
  // ----------------------------------------------

  pageContent.innerHTML = `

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
            ${averageCycle !== null
              ? averageCycle + ' days'
              : '--'}
          </p>
        </div>

        <div class="insight-card">
          <h3>Average Period</h3>

          <p class="insight-number">
            ${averageDuration !== null
              ? averageDuration + ' days'
              : '--'}
          </p>
        </div>

        <div class="insight-card">
          <h3>Shortest Cycle</h3>

          <p class="insight-number">
            ${shortestCycle !== null
              ? shortestCycle + ' days'
              : '--'}
          </p>
        </div>

        <div class="insight-card">
          <h3>Longest Cycle</h3>

          <p class="insight-number">
            ${longestCycle !== null
              ? longestCycle + ' days'
              : '--'}
          </p>
        </div>

        <div class="insight-card">
          <h3>Cycle Variation</h3>

          <p class="insight-number">
            ${cycleVariation !== null
              ? cycleVariation + ' days'
              : '--'}
          </p>

          <small>
            Difference between shortest and longest
          </small>
        </div>

        <div class="insight-card">
          <h3>Completed Periods</h3>

          <p class="insight-number">
            ${completedPeriods.length}
          </p>
        </div>

      </div>

    </section>

    <section class="insights-section">

      <h2>Historical Comparison</h2>

      <div class="insight-card">

        <h3>Latest Cycle Comparison</h3>

        ${comparisonHTML}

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

        ${monthlyHTML}

      </div>

    </section>

    <section class="insights-section">

      <h2>Detailed Cycle Records</h2>

      <div class="insight-card">

        ${cycleTableHTML}

      </div>

    </section>

    <section class="insights-section">

      <h2>Data Overview</h2>

      <div class="insights-grid">

        <div class="insight-card">
          <h3>Recorded Start Dates</h3>

          <p class="insight-number">
            ${sortedPeriods.length}
          </p>
        </div>

        <div class="insight-card">
          <h3>Cycle Intervals</h3>

          <p class="insight-number">
            ${cycleLengths.length}
          </p>
        </div>

        <div class="insight-card">
          <h3>Completed Durations</h3>

          <p class="insight-number">
            ${durations.length}
          </p>
        </div>

        <div class="insight-card">
          <h3>Daily Entries</h3>

          <p class="insight-number">
            ${dailyLogs.length}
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

  `

  renderCycleChart(cycleLengths)
  renderDurationChart(durations)
  renderSymptomChart(sortedSymptoms)

}

// ==================================================
// CYCLE HISTORY CHART
// ==================================================

function renderCycleChart(cycleLengths) {

  const container = document.querySelector('#cycle-chart')

  if (!container) return

  if (cycleLengths.length === 0) {

    container.innerHTML = `
      <p class="chart-empty">
        Record at least two period start dates
        to display your cycle history.
      </p>
    `

    return

  }

  const values = cycleLengths.map(item => item.length)

  const width = Math.max(650, values.length * 85)
  const height = 300

  const left = 50
  const right = 30
  const top = 30
  const bottom = 50

  const minimum = Math.min(...values) - 5
  const maximum = Math.max(...values) + 5

  const range = Math.max(1, maximum - minimum)

  const chartWidth = width - left - right
  const chartHeight = height - top - bottom

  const points = values.map((value, index) => {

    const x = values.length === 1
      ? width / 2
      : left + index / (values.length - 1) * chartWidth

    const y = top +
      (maximum - value) / range * chartHeight

    return { x, y, value }

  })

  let gridHTML = ''

  for (let i = 0; i <= 4; i++) {

    const y = top + i / 4 * chartHeight

    const label = Math.round(
      maximum - i / 4 * range
    )

    gridHTML += `

      <line
        x1="${left}"
        y1="${y}"
        x2="${width - right}"
        y2="${y}"
        class="chart-grid-line"
      />

      <text
        x="${left - 10}"
        y="${y + 4}"
        text-anchor="end"
        class="chart-axis-label"
      >
        ${label}
      </text>

    `

  }

  const line = points.map(
    point => `${point.x},${point.y}`
  ).join(' ')

  const pointHTML = points.map(
    (point, index) => `

      <circle
        cx="${point.x}"
        cy="${point.y}"
        r="5"
        class="chart-point"
      />

      <text
        x="${point.x}"
        y="${point.y - 12}"
        text-anchor="middle"
        class="chart-value-label"
      >
        ${point.value}
      </text>

      <text
        x="${point.x}"
        y="${height - 15}"
        text-anchor="middle"
        class="chart-axis-label"
      >
        ${index + 1}
      </text>

    `
  ).join('')

  container.innerHTML = `

    <div class="chart-scroll">

      <svg
        viewBox="0 0 ${width} ${height}"
        class="insight-svg"
        role="img"
        aria-label="Historical cycle interval chart"
      >

        ${gridHTML}

        <polyline
          points="${line}"
          class="chart-line"
        />

        ${pointHTML}

      </svg>

    </div>

    <p class="chart-caption">
      Each point represents an interval between
      two consecutive period start dates.
    </p>

  `

}

// ==================================================
// PERIOD DURATION CHART
// ==================================================

function renderDurationChart(durations) {

  const container = document.querySelector('#duration-chart')

  if (!container) return

  if (durations.length === 0) {

    container.innerHTML = `
      <p class="chart-empty">
        No completed periods available yet.
      </p>
    `

    return

  }

  const width = 750
  const rowHeight = 48

  const height = Math.max(
    150,
    durations.length * rowHeight + 35
  )

  const maxValue = Math.max(
    ...durations.map(item => item.duration),
    1
  )

  const start = 145
  const maxBarWidth = 480

  const bars = durations.map((item, index) => {

    const y = 20 + index * rowHeight

    const barWidth =
      item.duration / maxValue * maxBarWidth

    return `

      <text
        x="130"
        y="${y + 17}"
        text-anchor="end"
        class="chart-axis-label"
      >
        ${escapeHTML(formatDate(item.startDate))}
      </text>

      <rect
        x="${start}"
        y="${y}"
        width="${barWidth}"
        height="25"
        rx="5"
        class="chart-bar"
      />

      <text
        x="${start + barWidth + 8}"
        y="${y + 17}"
        class="chart-value-label"
      >
        ${item.duration} days
      </text>

    `

  }).join('')

  container.innerHTML = `

    <div class="chart-scroll">

      <svg
        viewBox="0 0 ${width} ${height}"
        class="insight-svg"
        role="img"
        aria-label="Period duration history chart"
      >

        ${bars}

      </svg>

    </div>

  `

}

// ==================================================
// SYMPTOM FREQUENCY CHART
// ==================================================

function renderSymptomChart(sortedSymptoms) {

  const container = document.querySelector('#symptom-chart')

  if (!container) return

  if (sortedSymptoms.length === 0) {

    container.innerHTML = `
      <p class="chart-empty">
        No symptom information available yet.
      </p>
    `

    return

  }

  const maximum = sortedSymptoms[0][1]

  container.innerHTML = sortedSymptoms.map(
    ([symptom, count]) => {

      const percentage = count / maximum * 100

      return `

        <div class="symptom-stat">

          <div class="symptom-stat-header">

            <span>${escapeHTML(symptom)}</span>

            <strong>
              ${count} ${count === 1 ? 'entry' : 'entries'}
            </strong>

          </div>

          <div class="insight-progress">

            <div
              class="insight-progress-fill"
              style="width: ${percentage}%"
            ></div>

          </div>

        </div>

      `

    }
  ).join('')

}

// ==================================================
// PLACEHOLDER PAGES
// ==================================================

function showPlaceholder(page) {

  const pageContent = document.querySelector('#page-content')

  const pageNames = {
    settings: 'Settings'
  }

  pageContent.innerHTML = `

    <header class="page-header">

      <div>
        <h1>${pageNames[page] || 'Coming Soon'}</h1>
        <p>This section is currently under development.</p>
      </div>

    </header>

    <div class="welcome-card">

      <h2>Coming soon</h2>

      <p>This section is currently under development.</p>

    </div>

  `

}

// ==================================================
// DATE HELPERS
// ==================================================

function getDateKey(date) {

  const year = date.getFullYear()

  const month = String(
    date.getMonth() + 1
  ).padStart(2, '0')

  const day = String(
    date.getDate()
  ).padStart(2, '0')

  return `${year}-${month}-${day}`

}

function isValidDateKey(value) {

  if (typeof value !== 'string') return false

  if (!/^\d{4}-\d{2}-\d{2}$/.test(value)) return false

  const date = parseDate(value)

  return !Number.isNaN(date.getTime()) &&
    getUTCDateKey(date) === value

}

function getUTCDateKey(date) {

  const year = date.getUTCFullYear()

  const month = String(
    date.getUTCMonth() + 1
  ).padStart(2, '0')

  const day = String(
    date.getUTCDate()
  ).padStart(2, '0')

  return `${year}-${month}-${day}`

}

function parseDate(dateString) {

  const [year, month, day] = dateString
    .split('-')
    .map(Number)

  return new Date(Date.UTC(year, month - 1, day))

}

function formatDate(dateString) {

  if (!isValidDateKey(dateString)) return '--'

  const [year, month, day] = dateString.split('-')

  return `${day}/${month}/${year}`

}

function formatTime(timeString) {

  if (!timeString) return ''

  const [hours, minutes] = timeString.split(':').map(Number)

  const suffix = hours >= 12 ? 'PM' : 'AM'

  const displayHours = hours % 12 || 12

  return `${displayHours}:${String(minutes).padStart(2, '0')} ${suffix}`

}

function escapeHTML(value) {

  return String(value).replace(/[&<>"']/g, character => ({

    '&': '&amp;',
    '<': '&lt;',
    '>': '&gt;',
    '"': '&quot;',
    "'": '&#39;'

  })[character])

}

// ==================================================
// APPLICATION INITIALIZATION
// ==================================================

async function initializeApplication() {

  try {

    db = await openDatabase()

    periods = await getAllRecords(PERIOD_STORE)

    dailyLogs = await getAllRecords(DAILY_LOG_STORE)

    sortPeriods()
    sortDailyLogs()

    showDashboard()

    console.log('Luna database initialized successfully.')

  } catch (error) {

    console.error('Luna initialization failed:', error)

    document.querySelector('#page-content').innerHTML = `

      <div class="welcome-card">

        <h2>Database initialization failed</h2>

        <p>Unable to load Luna's local database.</p>

        <p>Please check the browser console for details.</p>

      </div>

    `

  }

}

initializeApplication()