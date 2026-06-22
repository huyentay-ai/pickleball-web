const Scheduler = {
    MATCHES_PER_DAY_MIN: 3,
    MATCHES_PER_DAY_MAX: 4,
    START_DATE: new Date(2026, 6, 1), // July 1, 2026 (month is 0-indexed)
    MATCH_TIMES: ['08:00', '09:30', '14:00', '15:30'],

    getWeekendDates(startDate, count) {
        const dates = [];
        const current = new Date(startDate);

        while (dates.length < count) {
            const day = current.getDay();
            if (day === 0 || day === 6) {
                dates.push(new Date(current));
            }
            current.setDate(current.getDate() + 1);
        }
        return dates;
    },

    formatDate(date) {
        const days = ['Chủ nhật', 'Thứ hai', 'Thứ ba', 'Thứ tư', 'Thứ năm', 'Thứ sáu', 'Thứ bảy'];
        const dayName = days[date.getDay()];
        const dd = String(date.getDate()).padStart(2, '0');
        const mm = String(date.getMonth() + 1).padStart(2, '0');
        const yyyy = date.getFullYear();
        return `${dayName}, ${dd}/${mm}/${yyyy}`;
    },

    scheduleMatches(matches) {
        const totalMatches = matches.length;
        const daysNeeded = Math.ceil(totalMatches / this.MATCHES_PER_DAY_MIN);
        const weekendDates = this.getWeekendDates(this.START_DATE, daysNeeded + 5);

        const schedule = [];
        let matchIdx = 0;

        for (let i = 0; i < weekendDates.length && matchIdx < totalMatches; i++) {
            const remaining = totalMatches - matchIdx;
            const daysLeft = weekendDates.length - i;
            let matchesThisDay;

            if (remaining <= this.MATCHES_PER_DAY_MAX) {
                matchesThisDay = remaining;
            } else {
                matchesThisDay = remaining / daysLeft >= this.MATCHES_PER_DAY_MAX
                    ? this.MATCHES_PER_DAY_MAX
                    : this.MATCHES_PER_DAY_MIN;
            }

            matchesThisDay = Math.min(matchesThisDay, this.MATCHES_PER_DAY_MAX, remaining);

            const dayMatches = [];
            for (let j = 0; j < matchesThisDay && matchIdx < totalMatches; j++) {
                const match = matches[matchIdx];
                match.date = weekendDates[i];
                match.time = this.MATCH_TIMES[j];
                match.dateStr = this.formatDate(weekendDates[i]);
                dayMatches.push(match);
                matchIdx++;
            }

            schedule.push({
                date: weekendDates[i],
                dateStr: this.formatDate(weekendDates[i]),
                matches: dayMatches
            });
        }

        return schedule;
    },

    scheduleKnockoutRounds(rounds, lastGroupDate) {
        const startFrom = lastGroupDate ? new Date(lastGroupDate) : new Date(this.START_DATE);
        startFrom.setDate(startFrom.getDate() + 1);

        const allKnockoutMatches = [];
        rounds.forEach(round => {
            const playableMatches = round.matches.filter(m => !m.isBye);
            allKnockoutMatches.push(...playableMatches);
        });

        if (allKnockoutMatches.length === 0) return [];

        const daysNeeded = Math.ceil(allKnockoutMatches.length / this.MATCHES_PER_DAY_MIN);
        const weekendDates = this.getWeekendDates(startFrom, daysNeeded + 5);

        const schedule = [];
        let matchIdx = 0;

        for (let i = 0; i < weekendDates.length && matchIdx < allKnockoutMatches.length; i++) {
            const remaining = allKnockoutMatches.length - matchIdx;
            let matchesThisDay = Math.min(
                remaining <= this.MATCHES_PER_DAY_MAX ? remaining : this.MATCHES_PER_DAY_MIN,
                this.MATCHES_PER_DAY_MAX,
                remaining
            );

            const dayMatches = [];
            for (let j = 0; j < matchesThisDay && matchIdx < allKnockoutMatches.length; j++) {
                const match = allKnockoutMatches[matchIdx];
                match.date = weekendDates[i];
                match.time = this.MATCH_TIMES[j];
                match.dateStr = this.formatDate(weekendDates[i]);
                dayMatches.push(match);
                matchIdx++;
            }

            schedule.push({
                date: weekendDates[i],
                dateStr: this.formatDate(weekendDates[i]),
                matches: dayMatches
            });
        }

        return schedule;
    }
};
