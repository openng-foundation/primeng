/**
 * Generates assets/data/contributors.json — the people shown in the
 * "Maintained by its community" section of the landing page — from the
 * GitHub API.
 *
 * - maintainers: the MAINTAINERS list below, in that order. It is written by
 *   hand; the API only supplies their avatar and name
 * - recent: the ten most active human commit authors on main over the last
 *   RECENT_DAYS days, maintainers left out
 * - total: every human commit author on main since the repository was created,
 *   maintainers included (the history inherited from PrimeNG is left out on
 *   purpose). Shown as the "+N" avatar that closes the recent list
 *
 * The file is committed, so the site never depends on the API at runtime. If
 * the API cannot be reached (offline build, rate limit) the existing file is
 * kept and the script exits successfully. Set GITHUB_TOKEN to raise the rate
 * limit; five or so unauthenticated requests are enough otherwise.
 */
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const OUTPUT = path.resolve(__dirname, '../assets/data/contributors.json');

const REPO = 'openng-org/optimus-ui';
const BRANCH = 'main';
/** Creation date of the repository: commits before it are PrimeNG history. */
const SINCE = '2026-06-29T00:00:00Z';
const RECENT_DAYS = 90;
const RECENT_COUNT = 10;
/** Accounts that author commits but are not people. Bots are skipped by their GitHub account type. */
const EXCLUDED_LOGINS = new Set(['claude']);
/** GitHub logins of the maintainers, in display order. Edit this list by hand. */
const MAINTAINERS = ['geromegrignon', 'dominicbachmann', 'jase88', 'rene-schakmann', 'vis-iks'];

const isPerson = (user) => !!user && user.type === 'User' && !EXCLUDED_LOGINS.has(user.login);

const toPerson = (user, name) => ({
    login: user.login,
    name: name || user.login,
    avatarUrl: user.avatar_url,
    url: user.html_url
});

/**
 * Turns raw GitHub API payloads into the contributors file.
 * @param {object[]} commits `GET /repos/{repo}/commits` items, newest first
 * @param {Date} now
 */
export function summarize(commits, now = new Date()) {
    const recentSince = new Date(now.getTime() - RECENT_DAYS * 24 * 60 * 60 * 1000).toISOString();
    const authors = new Map();

    for (const commit of commits) {
        if (!isPerson(commit.author)) continue;

        const date = commit.commit.author.date;
        let author = authors.get(commit.author.login);

        if (!author) {
            // Commits arrive newest first, so the first one seen carries the latest name and date.
            author = { ...toPerson(commit.author, commit.commit.author.name), commits: 0, recentCommits: 0, lastCommitAt: date };
            authors.set(commit.author.login, author);
        }

        author.commits++;
        if (date >= recentSince) author.recentCommits++;
    }

    const maintainerLogins = new Set(MAINTAINERS);

    const recent = [...authors.values()]
        .filter((author) => author.recentCommits > 0 && !maintainerLogins.has(author.login))
        .sort((a, b) => b.recentCommits - a.recentCommits || b.lastCommitAt.localeCompare(a.lastCommitAt))
        .slice(0, RECENT_COUNT)
        .map(({ login, name, avatarUrl, url, recentCommits }) => ({ login, name, avatarUrl, url, commits: recentCommits }));

    const maintainers = MAINTAINERS.map((login) => {
        const author = authors.get(login);

        // A maintainer without a commit on main yet still gets a card, from GitHub's public profile URLs.
        return author ? { login, name: author.name, avatarUrl: author.avatarUrl, url: author.url } : { login, name: login, avatarUrl: `https://github.com/${login}.png`, url: `https://github.com/${login}` };
    });

    return {
        generatedAt: now.toISOString(),
        since: SINCE,
        recentDays: RECENT_DAYS,
        total: authors.size,
        recent,
        maintainers
    };
}

async function fetchPages(endpoint, maxPages) {
    const headers = { Accept: 'application/vnd.github+json', 'User-Agent': 'optimus-ui-docs' };
    if (process.env.GITHUB_TOKEN) headers.Authorization = `Bearer ${process.env.GITHUB_TOKEN}`;

    const items = [];

    for (let page = 1; page <= maxPages; page++) {
        const response = await fetch(`https://api.github.com/repos/${REPO}/${endpoint}&per_page=100&page=${page}`, { headers });

        if (!response.ok) throw new Error(`GitHub API answered ${response.status} for ${endpoint}`);

        const batch = await response.json();
        items.push(...batch);

        if (batch.length < 100) break;
    }

    return items;
}

async function main() {
    try {
        const commits = await fetchPages(`commits?sha=${BRANCH}&since=${SINCE}`, 30);
        const data = summarize(commits);

        if (data.recent.length === 0) throw new Error('no recent contributors found');

        fs.writeFileSync(OUTPUT, JSON.stringify(data, null, 4) + '\n');
        console.log(`✓ Generated assets/data/contributors.json: ${data.total} contributors, ${data.recent.length} recent, ${data.maintainers.length} maintainers`);
    } catch (error) {
        console.warn(`⚠ Could not refresh contributors.json (${error.message}); keeping the committed file.`);
    }
}

// Only fetch when run as a script, so summarize() can be imported on its own.
if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
    main();
}
