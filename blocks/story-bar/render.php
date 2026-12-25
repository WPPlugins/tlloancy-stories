<?php
/**
 * Story bar front-end markup.
 *
 * @package Tlloancy_Stories
 *
 * @var array $attributes Block attributes.
 */

if ( ! defined( 'ABSPATH' ) ) {
	exit;
}

// phpcs:ignore WordPress.Security.EscapeOutput.OutputNotEscaped -- Escaped piece by piece in render_bar().
echo TLST_Blocks::render_bar( $attributes );
