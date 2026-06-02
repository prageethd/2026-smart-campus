import { useState, useEffect, useRef } from 'react';
import './DateTimePicker.css';

const MONTHS = ['January','February','March','April','May','June','July','August','September','October','November','December'];
const DAYS = ['Su','Mo','Tu','We','Th','Fr','Sa'];

// pad to 2 digits
const p = (n) => String(n).padStart(2, '0');

// "YYYY-MM-DDTHH:MM:SS" → { year, month, day, hour, minute }
const parseVal = (val) => {
    if (!val) return null;
    const [datePart, timePart] = val.split('T');
    const [year, month, day] = datePart.split('-').map(Number);
    const [hour, minute] = timePart.split(':').map(Number);
    return { year, month, day, hour, minute };
};

// { year, month, day, hour, minute } → "YYYY-MM-DDTHH:MM:SS"
const toVal = ({ year, month, day, hour, minute }) =>
    `${year}-${p(month)}-${p(day)}T${p(hour)}:${p(minute)}:00`;

const DateTimePicker = ({ label, value, onChange, minValue, disabled, required }) => {
    const now = new Date();
    const minParsed = minValue ? parseVal(minValue) : null;

    const [open, setOpen] = useState(false);
    const [viewYear, setViewYear] = useState(now.getFullYear());
    const [viewMonth, setViewMonth] = useState(now.getMonth() + 1); // 1-based
    const [selected, setSelected] = useState(value ? parseVal(value) : null);
    const [hour, setHour] = useState(selected ? selected.hour : now.getHours());
    const [minute, setMinute] = useState(selected ? selected.minute : 0);
    const ref = useRef(null);

    // Sync external value changes
    useEffect(() => {
        if (value) {
            const p = parseVal(value);
            setSelected(p);
            setHour(p.hour);
            setMinute(p.minute);
            setViewYear(p.year);
            setViewMonth(p.month);
        } else {
            setSelected(null);
        }
    }, [value]);

    // Close on outside click
    useEffect(() => {
        const handler = (e) => { if (ref.current && !ref.current.contains(e.target)) setOpen(false); };
        document.addEventListener('mousedown', handler);
        return () => document.removeEventListener('mousedown', handler);
    }, []);

    const isPastDate = (year, month, day) => {
        if (!minParsed) return false;
        if (year < minParsed.year) return true;
        if (year === minParsed.year && month < minParsed.month) return true;
        if (year === minParsed.year && month === minParsed.month && day < minParsed.day) return true;
        return false;
    };

    const isToday = (year, month, day) => {
        if (!minParsed) return false;
        return year === minParsed.year && month === minParsed.month && day === minParsed.day;
    };

    const isPastHour = (h) => {
        if (!selected || !minParsed) return false;
        if (!isToday(selected.year, selected.month, selected.day)) return false;
        return h < minParsed.hour;
    };

    const isPastMinute = (m) => {
        if (!selected || !minParsed) return false;
        if (!isToday(selected.year, selected.month, selected.day)) return false;
        if (hour > minParsed.hour) return false;
        if (hour === minParsed.hour) return m <= minParsed.minute;
        return false;
    };

    const getDaysInMonth = (y, m) => new Date(y, m, 0).getDate();
    const getFirstDayOfMonth = (y, m) => new Date(y, m - 1, 1).getDay();

    const prevMonth = () => {
        if (viewMonth === 1) { setViewMonth(12); setViewYear(y => y - 1); }
        else setViewMonth(m => m - 1);
    };

    const nextMonth = () => {
        if (viewMonth === 12) { setViewMonth(1); setViewYear(y => y + 1); }
        else setViewMonth(m => m + 1);
    };

    const selectDay = (day) => {
        if (isPastDate(viewYear, viewMonth, day)) return;
        const newSel = { year: viewYear, month: viewMonth, day, hour, minute };
        // If today and current hour is past, bump to min hour
        if (isToday(viewYear, viewMonth, day) && minParsed && hour < minParsed.hour) {
            newSel.hour = minParsed.hour;
            newSel.minute = minParsed.minute + 1 > 59 ? 0 : minParsed.minute + 1;
            setHour(newSel.hour);
            setMinute(newSel.minute);
        }
        setSelected(newSel);
        onChange(toVal(newSel));
    };

    const handleHourClick = (h) => {
        if (isPastHour(h)) return;
        setHour(h);
        if (selected) {
            const updated = { ...selected, hour: h };
            setSelected(updated);
            onChange(toVal(updated));
        }
    };

    const handleMinuteClick = (m) => {
        if (isPastMinute(m)) return;
        setMinute(m);
        if (selected) {
            const updated = { ...selected, minute: m };
            setSelected(updated);
            onChange(toVal(updated));
        }
    };

    const displayValue = selected
        ? `${p(selected.day)}/${p(selected.month)}/${selected.year}  ${p(selected.hour)}:${p(selected.minute)}`
        : '';

    const daysInMonth = getDaysInMonth(viewYear, viewMonth);
    const firstDay = getFirstDayOfMonth(viewYear, viewMonth);

    // Can we go to previous month?
    const canGoPrev = minParsed
        ? (viewYear > minParsed.year || (viewYear === minParsed.year && viewMonth > minParsed.month))
        : true;

    return (
        <div className="dtp-wrap" ref={ref}>
            <label className="bk-label">{label}{required && ' *'}</label>
            <button
                type="button"
                className={`dtp-trigger ${disabled ? 'dtp-disabled' : ''} ${open ? 'dtp-open' : ''}`}
                onClick={() => !disabled && setOpen(o => !o)}
                disabled={disabled}
            >
                <span className={displayValue ? 'dtp-val' : 'dtp-placeholder'}>
                    {displayValue || 'Select date & time'}
                </span>
                <span className="dtp-icon">📅</span>
            </button>

            {open && (
                <div className="dtp-panel">
                    {/* Calendar */}
                    <div className="dtp-calendar">
                        <div className="dtp-cal-header">
                            <button type="button" className="dtp-nav" onClick={prevMonth} disabled={!canGoPrev}>‹</button>
                            <span className="dtp-month-label">{MONTHS[viewMonth - 1]} {viewYear}</span>
                            <button type="button" className="dtp-nav" onClick={nextMonth}>›</button>
                        </div>
                        <div className="dtp-day-names">
                            {DAYS.map(d => <span key={d}>{d}</span>)}
                        </div>
                        <div className="dtp-days">
                            {Array.from({ length: firstDay }).map((_, i) => <span key={`e${i}`} />)}
                            {Array.from({ length: daysInMonth }, (_, i) => i + 1).map(day => {
                                const past = isPastDate(viewYear, viewMonth, day);
                                const isSelected = selected &&
                                    selected.year === viewYear &&
                                    selected.month === viewMonth &&
                                    selected.day === day;
                                const todayMark = isToday(viewYear, viewMonth, day);
                                return (
                                    <button
                                        key={day}
                                        type="button"
                                        className={`dtp-day ${past ? 'dtp-past' : ''} ${isSelected ? 'dtp-selected' : ''} ${todayMark && !past ? 'dtp-today' : ''}`}
                                        onClick={() => selectDay(day)}
                                        disabled={past}
                                    >
                                        {day}
                                    </button>
                                );
                            })}
                        </div>
                    </div>

                    {/* Time picker — only show after day selected */}
                    {selected && (
                        <div className="dtp-time">
                            <div className="dtp-time-label">Select Time</div>
                            <div className="dtp-time-cols">
                                {/* Hours */}
                                <div className="dtp-time-col">
                                    <div className="dtp-time-col-label">Hour</div>
                                    <div className="dtp-time-scroll">
                                        {Array.from({ length: 24 }, (_, h) => {
                                            const past = isPastHour(h);
                                            return (
                                                <button
                                                    key={h}
                                                    type="button"
                                                    className={`dtp-time-btn ${past ? 'dtp-past' : ''} ${hour === h ? 'dtp-selected' : ''}`}
                                                    onClick={() => handleHourClick(h)}
                                                    disabled={past}
                                                >
                                                    {p(h)}
                                                </button>
                                            );
                                        })}
                                    </div>
                                </div>
                                {/* Minutes — every minute */}
                                <div className="dtp-time-col">
                                    <div className="dtp-time-col-label">Minute</div>
                                    <div className="dtp-time-scroll">
                                        {Array.from({ length: 60 }, (_, m) => {
                                            const past = isPastMinute(m);
                                            return (
                                                <button
                                                    key={m}
                                                    type="button"
                                                    className={`dtp-time-btn ${past ? 'dtp-past' : ''} ${minute === m ? 'dtp-selected' : ''}`}
                                                    onClick={() => handleMinuteClick(m)}
                                                    disabled={past}
                                                >
                                                    {p(m)}
                                                </button>
                                            );
                                        })}
                                    </div>
                                </div>
                            </div>
                        </div>
                    )}

                    <div className="dtp-footer">
                        <button type="button" className="dtp-done" onClick={() => setOpen(false)}>
                            {selected ? `Confirm: ${displayValue}` : 'Close'}
                        </button>
                    </div>
                </div>
            )}
        </div>
    );
};

export default DateTimePicker;
