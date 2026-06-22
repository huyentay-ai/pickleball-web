const App = {
    state: {
        players: [],
        teams: [],
        groups: [],
        groupMatches: [],
        groupSchedule: [],
        knockoutRounds: [],
        knockoutSchedule: []
    },

    init() {
        document.getElementById('btn-generate').addEventListener('click', () => this.generateTournament());
        document.getElementById('btn-sample').addEventListener('click', () => this.loadSampleData());
        document.getElementById('btn-shuffle').addEventListener('click', () => this.shuffleTeams());
        document.getElementById('btn-confirm-teams').addEventListener('click', () => this.confirmTeams());
    },

    loadSampleData() {
        const samplePlayers = [
            'Nguyễn Văn An', 'Trần Thị Bình',
            'Lê Văn Cường', 'Phạm Thị Dung',
            'Hoàng Văn Em', 'Vũ Thị Phương',
            'Đặng Văn Giang', 'Bùi Thị Hà',
            'Ngô Văn Inh', 'Đinh Thị Kim',
            'Lý Văn Long', 'Mai Thị Ngọc',
            'Phan Văn Oanh', 'Trịnh Thị Phúc',
            'Dương Văn Quang', 'Hồ Thị Ry'
        ];
        document.getElementById('player-list').value = samplePlayers.join('\n');
    },

    generateTournament() {
        const input = document.getElementById('player-list').value.trim();
        const players = input.split('\n').map(p => p.trim()).filter(p => p.length > 0);

        if (players.length < 4) {
            alert('Cần ít nhất 4 vận động viên để tạo giải đấu!');
            return;
        }
        if (players.length % 2 !== 0) {
            alert('Số lượng vận động viên phải là số chẵn để ghép cặp đôi!');
            return;
        }

        this.state.players = players;
        this.state.teams = Tournament.createTeams(players);
        this.renderTeams();
        this.showSection('teams-section');
    },

    shuffleTeams() {
        this.state.teams = Tournament.createTeams(this.state.players);
        this.renderTeams();
    },

    confirmTeams() {
        const teams = this.state.teams;

        this.state.groups = Tournament.createGroups(teams);
        this.state.groupMatches = Tournament.generateGroupMatches(this.state.groups);
        this.state.groupSchedule = Scheduler.scheduleMatches(this.state.groupMatches);

        this.renderGroups();
        this.renderSchedule();
        this.showSection('groups-section');
        this.showSection('schedule-section');
        this.showSection('standings-section');
        this.renderStandings();
    },

    renderTeams() {
        const container = document.getElementById('teams-container');
        container.innerHTML = this.state.teams.map(team => `
            <div class="team-card">
                <div class="team-name">${team.name}</div>
                ${team.players.map(p => `<div class="player">${p}</div>`).join('')}
            </div>
        `).join('');
    },

    renderGroups() {
        const container = document.getElementById('groups-container');
        container.innerHTML = this.state.groups.map(group => {
            const rows = group.teams.map(team => `
                <tr>
                    <td>${team.name}</td>
                    <td>${team.stats.played}</td>
                    <td>${team.stats.won}</td>
                    <td>${team.stats.lost}</td>
                    <td>${team.stats.setsWon}-${team.stats.setsLost}</td>
                    <td><strong>${team.stats.points}</strong></td>
                </tr>
            `).join('');

            return `
                <div class="group-block">
                    <h3>${group.name}</h3>
                    <table class="group-table">
                        <thead>
                            <tr>
                                <th>Đội</th>
                                <th>Đã đấu</th>
                                <th>Thắng</th>
                                <th>Thua</th>
                                <th>Hiệp (T-B)</th>
                                <th>Điểm</th>
                            </tr>
                        </thead>
                        <tbody>${rows}</tbody>
                    </table>
                </div>
            `;
        }).join('');
    },

    renderSchedule() {
        const container = document.getElementById('schedule-container');
        const allSchedule = [...this.state.groupSchedule, ...this.state.knockoutSchedule];

        container.innerHTML = allSchedule.map(day => {
            const matchCards = day.matches.map(match => {
                const t1Name = match.team1 ? `${match.team1.name}` : 'TBD';
                const t2Name = match.team2 ? `${match.team2.name}` : 'TBD';
                const t1Players = match.team1 ? match.team1.players.join(' & ') : '';
                const t2Players = match.team2 ? match.team2.players.join(' & ') : '';
                const matchType = match.type === 'knockout' ? 'knockout-match' : 'group-match';
                const roundLabel = match.type === 'knockout' ? match.round : match.group;

                let scoreSection;
                if (match.played) {
                    scoreSection = `
                        <div>
                            <div class="match-result">${match.score1} - ${match.score2}</div>
                            <div class="match-winner">🏆 ${match.winner.name}</div>
                        </div>
                    `;
                } else {
                    scoreSection = `
                        <div class="match-score">
                            <input type="number" class="score-input" min="0" max="3"
                                   data-match-id="${match.id}" data-team="1" placeholder="0">
                            <span class="score-separator">-</span>
                            <input type="number" class="score-input" min="0" max="3"
                                   data-match-id="${match.id}" data-team="2" placeholder="0">
                            <button class="btn btn-small btn-success btn-save-score"
                                    data-match-id="${match.id}">Lưu</button>
                        </div>
                    `;
                }

                return `
                    <div class="match-card ${matchType}">
                        <div class="match-info">
                            <div class="match-teams">
                                <span>${t1Name}</span>
                                <span class="vs">VS</span>
                                <span>${t2Name}</span>
                            </div>
                            <div class="match-meta">
                                ${t1Players} &mdash; ${t2Players}
                            </div>
                            <div class="match-meta">${match.time || ''}</div>
                        </div>
                        <span class="match-round">${roundLabel}</span>
                        ${scoreSection}
                    </div>
                `;
            }).join('');

            return `
                <div class="schedule-day">
                    <h3>${day.dateStr}</h3>
                    ${matchCards}
                </div>
            `;
        }).join('');

        container.querySelectorAll('.btn-save-score').forEach(btn => {
            btn.addEventListener('click', (e) => this.saveScore(e));
        });
    },

    saveScore(e) {
        const matchId = parseInt(e.target.dataset.matchId);
        const container = e.target.closest('.match-card');
        const inputs = container.querySelectorAll('.score-input');
        const score1 = parseInt(inputs[0].value);
        const score2 = parseInt(inputs[1].value);

        if (isNaN(score1) || isNaN(score2)) {
            alert('Vui lòng nhập điểm số hợp lệ!');
            return;
        }
        if (score1 === score2) {
            alert('Trận đấu phải có đội thắng (điểm không được bằng nhau)!');
            return;
        }
        if (score1 < 0 || score1 > 3 || score2 < 0 || score2 > 3) {
            alert('Điểm số phải từ 0 đến 3!');
            return;
        }

        const match = this.findMatch(matchId);
        if (!match) return;

        match.score1 = score1;
        match.score2 = score2;
        match.played = true;
        match.winner = score1 > score2 ? match.team1 : match.team2;

        if (match.type === 'group') {
            Tournament.updateGroupStandings(match);
            this.renderGroups();
        }

        this.renderSchedule();
        this.renderStandings();
        this.checkGroupStageComplete();
    },

    findMatch(matchId) {
        let match = this.state.groupMatches.find(m => m.id === matchId);
        if (match) return match;

        for (const round of this.state.knockoutRounds) {
            match = round.matches.find(m => m.id === matchId);
            if (match) return match;
        }
        return null;
    },

    checkGroupStageComplete() {
        const allGroupPlayed = this.state.groupMatches.every(m => m.played);
        if (!allGroupPlayed) return;

        if (this.state.knockoutRounds.length > 0) return;

        const topPerGroup = this.state.groups.length === 1 ? 2 : 2;
        const qualified = Tournament.getQualifiedTeams(this.state.groups, topPerGroup);

        if (qualified.length < 2) return;

        this.state.knockoutRounds = Tournament.generateKnockoutMatches(qualified);

        const lastGroupDate = this.state.groupSchedule.length > 0
            ? this.state.groupSchedule[this.state.groupSchedule.length - 1].date
            : Scheduler.START_DATE;

        this.state.knockoutSchedule = Scheduler.scheduleKnockoutRounds(
            this.state.knockoutRounds, lastGroupDate
        );

        this.showSection('knockout-section');
        this.renderKnockout();
        this.renderSchedule();
    },

    renderKnockout() {
        const container = document.getElementById('knockout-container');
        container.innerHTML = this.state.knockoutRounds.map(round => {
            const matchCards = round.matches.map(match => {
                if (match.isBye) {
                    return `
                        <div class="match-card knockout-match">
                            <div class="match-info">
                                <div class="match-teams">
                                    <span>${match.winner.name}</span>
                                    <span class="vs">BYE</span>
                                </div>
                                <div class="match-meta">Tự động đi tiếp</div>
                            </div>
                        </div>
                    `;
                }

                const t1Name = match.team1 ? match.team1.name : 'Chờ kết quả';
                const t2Name = match.team2 ? match.team2.name : 'Chờ kết quả';

                let status = '';
                if (match.played) {
                    status = `<div class="match-result">${match.score1} - ${match.score2}</div>
                              <div class="match-winner">🏆 ${match.winner.name}</div>`;
                } else if (match.team1 && match.team2) {
                    status = '<div class="match-meta">Chưa thi đấu</div>';
                } else {
                    status = '<div class="match-meta">Chờ kết quả vòng trước</div>';
                }

                return `
                    <div class="match-card knockout-match">
                        <div class="match-info">
                            <div class="match-teams">
                                <span>${t1Name}</span>
                                <span class="vs">VS</span>
                                <span>${t2Name}</span>
                            </div>
                            ${status}
                        </div>
                        <span class="match-round">${round.name}</span>
                    </div>
                `;
            }).join('');

            return `
                <div class="knockout-round">
                    <h3>${round.name}</h3>
                    <div class="knockout-matches">${matchCards}</div>
                </div>
            `;
        }).join('');
    },

    renderStandings() {
        const container = document.getElementById('standings-container');
        const allTeams = this.state.teams.map(t => ({...t, stats: {...t.stats}}));

        allTeams.sort((a, b) => {
            if (b.stats.points !== a.stats.points) return b.stats.points - a.stats.points;
            const diffA = a.stats.setsWon - a.stats.setsLost;
            const diffB = b.stats.setsWon - b.stats.setsLost;
            if (diffB !== diffA) return diffB - diffA;
            return b.stats.setsWon - a.stats.setsWon;
        });

        const rows = allTeams.map((team, idx) => {
            const rankClass = idx < 3 ? `rank-${idx + 1}` : '';
            return `
                <tr>
                    <td class="${rankClass}">${team.name}</td>
                    <td>${team.players.join(' & ')}</td>
                    <td>${team.stats.played}</td>
                    <td>${team.stats.won}</td>
                    <td>${team.stats.lost}</td>
                    <td>${team.stats.setsWon}-${team.stats.setsLost}</td>
                    <td><strong>${team.stats.points}</strong></td>
                </tr>
            `;
        }).join('');

        container.innerHTML = `
            <table class="standings-table">
                <thead>
                    <tr>
                        <th>Đội</th>
                        <th>Vận động viên</th>
                        <th>Đã đấu</th>
                        <th>Thắng</th>
                        <th>Thua</th>
                        <th>Hiệp (T-B)</th>
                        <th>Điểm</th>
                    </tr>
                </thead>
                <tbody>${rows}</tbody>
            </table>
        `;
    },

    showSection(id) {
        document.getElementById(id).classList.remove('hidden');
        document.getElementById(id).scrollIntoView({ behavior: 'smooth', block: 'start' });
    },
};

document.addEventListener('DOMContentLoaded', () => App.init());
