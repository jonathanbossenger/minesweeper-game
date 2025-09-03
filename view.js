
import { render, useState, useEffect, useCallback } from '@wordpress/element';

function makeBoard(rows, cols, mines, exclude) {
	const board = Array.from({ length: rows }, () => Array(cols).fill({}));
	let mineCoords = new Set();
	while (mineCoords.size < mines) {
		const r = Math.floor(Math.random() * rows);
		const c = Math.floor(Math.random() * cols);
		if (exclude && exclude.r === r && exclude.c === c) continue;
		const key = r + ',' + c;
		mineCoords.add(key);
	}
	for (const key of mineCoords) {
		const [r, c] = key.split(',').map(Number);
		board[r][c] = { ...board[r][c], mine: true };
	}
	for (let r = 0; r < rows; r++) {
		for (let c = 0; c < cols; c++) {
			if (board[r][c].mine) continue;
			let cnt = 0;
			for (let dr = -1; dr <= 1; dr++) {
				for (let dc = -1; dc <= 1; dc++) {
					if (dr === 0 && dc === 0) continue;
					const nr = r + dr, nc = c + dc;
					if (nr >= 0 && nr < rows && nc >= 0 && nc < cols && board[nr][nc].mine) cnt++;
				}
			}
			board[r][c] = { ...board[r][c], count: cnt };
		}
	}
	return board;
}

function revealRecursively(board, revealed, r, c, rows, cols) {
	if (revealed[r][c]) return;
	revealed[r][c] = true;
	if (board[r][c].mine) return;
	if (board[r][c].count === 0) {
		for (let dr = -1; dr <= 1; dr++) {
			for (let dc = -1; dc <= 1; dc++) {
				const nr = r + dr, nc = c + dc;
				if (
					(nr !== r || nc !== c) &&
					nr >= 0 && nr < rows &&
					nc >= 0 && nc < cols &&
					!revealed[nr][nc]
				) {
					revealRecursively(board, revealed, nr, nc, rows, cols);
				}
			}
		}
	}
}
function createEmptyArray(rows, cols, val = false) {
	return Array.from({ length: rows }, () => Array(cols).fill(val));
}

function countFlags(flags) {
	return flags.reduce((acc, row) => acc + row.filter(Boolean).length, 0);
}

function MinesweeperGame({ rows = 8, cols = 8, mines = 10 }) {
	const [key, setKey] = useState(0);
	const [started, setStarted] = useState(false);
	const [board, setBoard] = useState(() => makeBoard(rows, cols, mines));
	const [revealed, setRevealed] = useState(() => createEmptyArray(rows, cols));
	const [flags, setFlags] = useState(() => createEmptyArray(rows, cols));
	const [mineExploded, setMineExploded] = useState(false);
	const [won, setWon] = useState(false);

	useEffect(() => {
		setKey((k) => k + 1);
		setStarted(false);
		setBoard(makeBoard(rows, cols, mines));
		setRevealed(createEmptyArray(rows, cols));
		setFlags(createEmptyArray(rows, cols));
		setMineExploded(false);
		setWon(false);
	}, [rows, cols, mines]);

	const handleCellClick = useCallback(
		(r, c) => {
			if (mineExploded || won) return;
			if (!started) {
				const newBoard = makeBoard(rows, cols, mines, { r, c });
				const newRevealed = createEmptyArray(rows, cols);
				revealRecursively(newBoard, newRevealed, r, c, rows, cols);
				setBoard(newBoard);
				setRevealed(newRevealed);
				setStarted(true);
				if (newBoard[r][c].mine) setMineExploded(true);
				return;
			}
			if (revealed[r][c] || flags[r][c]) return;
			if (board[r][c].mine) {
				const newRev = revealed.map(arr => arr.slice());
				newRev[r][c] = true;
				setRevealed(newRev);
				setMineExploded(true);
				return;
			}
			const newRevealed = revealed.map(arr => arr.slice());
			revealRecursively(board, newRevealed, r, c, rows, cols);
			setRevealed(newRevealed);
		},
		[started, board, revealed, mineExploded, won, rows, cols, mines, flags]
	);

	const handleRightClick = useCallback(
		(e, r, c) => {
			e.preventDefault();
			if (mineExploded || won) return;
			if (revealed[r][c]) return;
			const newFlags = flags.map((arr) => arr.slice());
			newFlags[r][c] = !newFlags[r][c];
			setFlags(newFlags);
		},
		[flags, revealed, mineExploded, won]
	);

	useEffect(() => {
		if (!started) return;
		let safe = 0, flaggedMines = 0;
		for (let r = 0; r < rows; r++) {
			for (let c = 0; c < cols; c++) {
				if (!board[r][c].mine && revealed[r][c]) safe++;
				if (board[r][c].mine && flags[r][c]) flaggedMines++;
			}
		}
		const totalSafe = rows * cols - mines;
		const allSafeRevealed = safe === totalSafe;
		const allMinesFlagged = countFlags(flags) === mines && flaggedMines === mines;
		if (allSafeRevealed || allMinesFlagged) {
			setWon(true);
		}
	}, [revealed, flags, board, rows, cols, mines, started]);

	const restartGame = () => {
		setKey((k) => k + 1);
		setStarted(false);
		setBoard(makeBoard(rows, cols, mines));
		setRevealed(createEmptyArray(rows, cols));
		setFlags(createEmptyArray(rows, cols));
		setMineExploded(false);
		setWon(false);
	};

	const grid = [];
	for (let r = 0; r < rows; r++) {
		const row = [];
		for (let c = 0; c < cols; c++) {
			const isFlag = flags[r][c];
			const isRevealed = revealed[r][c];
			let content = '';
			if (isRevealed) {
				if (board[r][c].mine) {
					content = '💣';
				} else if (board[r][c].count > 0) {
					content = board[r][c].count;
				}
			} else if (isFlag) {
				content = '🚩';
			}
			row.push(
				<td
					key={c}
					role="button"
					tabIndex={0}
					aria-label={
						isRevealed
							? (board[r][c].mine ? 'Mine' : 'Safe')
							: isFlag ? 'Flagged' : 'Hidden'
					}
					className={[
						'msw-cell',
						isRevealed ? 'msw-revealed' : '',
						isFlag ? 'msw-flagged' : '',
						mineExploded && board[r][c].mine ? 'msw-exploded' : '',
					].join(' ')}
					onClick={() => handleCellClick(r, c)}
					onContextMenu={(e) => handleRightClick(e, r, c)}
				>
					{content}
				</td>
			);
		}
		grid.push(<tr key={r}>{row}</tr>);
	}

	return (
		<div>
			<div className="msw-board">
				<table className="msw-table"><tbody>{grid}</tbody></table>
			</div>
			<div className="msw-info">
				{mineExploded && (
					<span className="msw-lose">💥 You hit a mine! Game over.</span>
				)}
				{won && (
					<span className="msw-win">🎉 You won! All mines found or all safe cells revealed.</span>
				)}
				{!mineExploded && !won && (
					<span className="msw-status">
						Flags: {countFlags(flags)} / {mines}
					</span>
				)}
			</div>
			<div style={{ textAlign: 'center', marginTop: '0.6em' }}>
				<button type="button" className="components-button is-secondary" onClick={restartGame}>
					Restart Game
				</button>
			</div>
		</div>
	);
}

function initMinesweeperBlocks() {
	const allBlocks = document.querySelectorAll('.wp-block-w0-minesweeper-game');
	allBlocks.forEach(root => {
		const { rows, cols, mines } = root.dataset;
		render(
			<MinesweeperGame
				rows={parseInt(rows, 10) || 8}
				cols={parseInt(cols, 10) || 8}
				mines={parseInt(mines, 10) || 10}
			/>,
			root
		);
	});
}
// DOMContentLoaded safety
if (document.readyState === 'loading') {
	document.addEventListener('DOMContentLoaded', initMinesweeperBlocks);
} else {
	initMinesweeperBlocks();
}
	