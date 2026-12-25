<?php
/**
 * Plugin Name: tlloancy Stories
 * Description: Story bubbles and cards hosted on your own site. Build each story from slide blocks and play it in a lightweight full-screen viewer.
 * Version: 1.0.0
 * Author: tlloancy
 * Text Domain: tlloancy-stories
 * Domain Path: /languages
 * Requires at least: 6.6
 * Requires PHP: 7.4
 * License: GPLv2 or later
 * License URI: https://www.gnu.org/licenses/gpl-2.0.html
 *
 * @package Tlloancy_Stories
 */

if ( ! defined( 'ABSPATH' ) ) {
	exit;
}

define( 'TLST_VERSION', '1.0.0' );
define( 'TLST_FILE', __FILE__ );
define( 'TLST_DIR', plugin_dir_path( __FILE__ ) );
define( 'TLST_URL', plugin_dir_url( __FILE__ ) );

require_once TLST_DIR . 'includes/class-tlst-post-type.php';
require_once TLST_DIR . 'includes/class-tlst-stories.php';
require_once TLST_DIR . 'includes/class-tlst-blocks.php';
require_once TLST_DIR . 'includes/class-tlst-admin.php';

TLST_Post_Type::init();
TLST_Blocks::init();
TLST_Admin::init();
