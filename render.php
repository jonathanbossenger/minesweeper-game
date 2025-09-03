<?php
$rows = isset( $attributes['rows'] ) ? intval( $attributes['rows'] ) : 8;
$cols = isset( $attributes['cols'] ) ? intval( $attributes['cols'] ) : 8;
$mines = isset( $attributes['mines'] ) ? intval( $attributes['mines'] ) : 10;

$props = sprintf(
	'data-rows="%d" data-cols="%d" data-mines="%d"',
	$rows,
	$cols,
	$mines
);

echo sprintf( '<div class="wp-block-w0-minesweeper-game" %s></div>', $props );
