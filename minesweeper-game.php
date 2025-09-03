<?php
/**
 * Plugin Name:       Minesweeper Game
 * Description:       A WordPress block that lets users play Minesweeper interactively right in posts or pages.
 * Version:           0.1.0
 * Author:            w0 block authoring tool
 * License:           GPL-2.0-or-later
 * License URI:       https://www.gnu.org/licenses/gpl-2.0.html
 * Text Domain:       minesweeper-game-block-wp
 *
 * @package MinesweeperGame
 */

if ( ! defined( 'ABSPATH' ) ) {
	exit; // Exit if accessed directly.
}
function minesweeper_game_block_init() {
	register_block_type( __DIR__ . '/build/');
}
add_action( 'init', 'minesweeper_game_block_init' );
