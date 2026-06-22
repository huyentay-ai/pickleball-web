const Tournament = {
    createTeams(players) {
        const shuffled = [...players].sort(() => Math.random() - 0.5);
        const teams = [];
        for (let i = 0; i < shuffled.length; i += 2) {
            teams.push({
                id: teams.length + 1,
                name: `Đội ${teams.length + 1}`,
                players: [shuffled[i], shuffled[i + 1]],
                stats: { played: 0, won: 0, lost: 0, setsWon: 0, setsLost: 0, points: 0 }
            });
        }
        return teams;
    },

    createGroups(teams) {
        const numTeams = teams.length;
        if (numTeams <= 4) {
            return [{ name: 'Bảng A', teams: [...teams] }];
        }
        if (numTeams <= 8) {
            const half = Math.ceil(numTeams / 2);
            return [
                { name: 'Bảng A', teams: teams.slice(0, half) },
                { name: 'Bảng B', teams: teams.slice(half) }
            ];
        }
        const groups = [];
        const groupLabels = ['A', 'B', 'C', 'D'];
        const numGroups = Math.min(4, Math.ceil(numTeams / 3));
        for (let i = 0; i < numGroups; i++) {
            groups.push({ name: `Bảng ${groupLabels[i]}`, teams: [] });
        }
        teams.forEach((team, idx) => {
            groups[idx % numGroups].teams.push(team);
        });
        return groups;
    },

    generateGroupMatches(groups) {
        const matches = [];
        let matchId = 1;
        groups.forEach((group, groupIdx) => {
            const groupTeams = group.teams;
            for (let i = 0; i < groupTeams.length; i++) {
                for (let j = i + 1; j < groupTeams.length; j++) {
                    matches.push({
                        id: matchId++,
                        type: 'group',
                        group: group.name,
                        team1: groupTeams[i],
                        team2: groupTeams[j],
                        score1: null,
                        score2: null,
                        winner: null,
                        played: false
                    });
                }
            }
        });
        return matches;
    },

    generateKnockoutMatches(qualifiedTeams) {
        let numSlots = 2;
        while (numSlots < qualifiedTeams.length) numSlots *= 2;

        const rounds = [];
        const roundNames = {
            2: 'Chung kết',
            4: 'Bán kết',
            8: 'Tứ kết',
            16: 'Vòng 1/8'
        };

        let currentTeams = [...qualifiedTeams];
        while (currentTeams.length < numSlots) {
            currentTeams.push(null);
        }

        let matchId = 1000;
        let remaining = numSlots;

        while (remaining > 1) {
            const roundName = roundNames[remaining] || `Vòng ${remaining} đội`;
            const roundMatches = [];

            for (let i = 0; i < remaining; i += 2) {
                const t1 = remaining === numSlots ? currentTeams[i] : null;
                const t2 = remaining === numSlots ? currentTeams[i + 1] : null;
                const isBye = (t1 && !t2) || (!t1 && t2);

                roundMatches.push({
                    id: matchId++,
                    type: 'knockout',
                    round: roundName,
                    team1: t1,
                    team2: t2,
                    score1: null,
                    score2: null,
                    winner: isBye ? (t1 || t2) : null,
                    played: isBye,
                    isBye: isBye
                });
            }

            rounds.push({ name: roundName, matches: roundMatches });
            remaining = remaining / 2;
        }

        return rounds;
    },

    getQualifiedTeams(groups, topN) {
        const qualified = [];
        groups.forEach(group => {
            const sorted = [...group.teams].sort((a, b) => {
                if (b.stats.points !== a.stats.points) return b.stats.points - a.stats.points;
                const diffA = a.stats.setsWon - a.stats.setsLost;
                const diffB = b.stats.setsWon - b.stats.setsLost;
                if (diffB !== diffA) return diffB - diffA;
                return b.stats.setsWon - a.stats.setsWon;
            });
            qualified.push(...sorted.slice(0, topN));
        });
        return qualified;
    },

    updateGroupStandings(match) {
        if (!match.played || match.type !== 'group') return;

        const t1 = match.team1;
        const t2 = match.team2;
        const s1 = match.score1;
        const s2 = match.score2;

        t1.stats.played++;
        t2.stats.played++;
        t1.stats.setsWon += s1;
        t1.stats.setsLost += s2;
        t2.stats.setsWon += s2;
        t2.stats.setsLost += s1;

        if (s1 > s2) {
            t1.stats.won++;
            t1.stats.points += 3;
            t2.stats.lost++;
            match.winner = t1;
        } else {
            t2.stats.won++;
            t2.stats.points += 3;
            t1.stats.lost++;
            match.winner = t2;
        }
    },

    simulateMatch(match) {
        const sets = [
            [11, Math.floor(Math.random() * 9)],
            [Math.floor(Math.random() * 9), 11],
            [11, Math.floor(Math.random() * 9)]
        ];

        const coin = Math.random();
        if (coin > 0.5) {
            match.score1 = 2;
            match.score2 = Math.random() > 0.5 ? 1 : 0;
        } else {
            match.score2 = 2;
            match.score1 = Math.random() > 0.5 ? 1 : 0;
        }
        match.played = true;
        match.winner = match.score1 > match.score2 ? match.team1 : match.team2;
    }
};
