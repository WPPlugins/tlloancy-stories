<?php
/**
 * Story list columns.
 *
 * @package Tlloancy_Stories
 */

if ( ! defined( 'ABSPATH' ) ) {
	exit;
}

class TLST_Admin {

	public static function init() {
		$type = TLST_Post_Type::POST_TYPE;
		add_filter( "manage_{$type}_posts_columns", array( __CLASS__, 'columns' ) );
		add_action( "manage_{$type}_posts_custom_column", array( __CLASS__, 'column' ), 10, 2 );
		add_filter( 'plugin_action_links_' . plugin_basename( TLST_FILE ), array( __CLASS__, 'plugin_links' ) );
	}

	/**
	 * @param string[] $columns Columns.
	 * @return string[]
	 */
	public static function columns( $columns ) {
		$out = array();
		foreach ( $columns as $key => $label ) {
			$out[ $key ] = $label;
			if ( 'title' === $key ) {
				$out['tlst_slides']  = __( 'Slides', 'tlloancy-stories' );
				$out['tlst_expires'] = __( 'Leaves the site', 'tlloancy-stories' );
			}
		}
		return $out;
	}

	/**
	 * @param string $column  Column.
	 * @param int    $post_id Story ID.
	 */
	public static function column( $column, $post_id ) {
		if ( 'tlst_slides' === $column ) {
			$post = get_post( $post_id );
			echo esc_html( number_format_i18n( $post ? count( TLST_Stories::slide_blocks( $post->post_content ) ) : 0 ) );
			return;
		}

		if ( 'tlst_expires' !== $column ) {
			return;
		}

		$post     = get_post( $post_id );
		$lifetime = (int) get_post_meta( $post_id, TLST_Post_Type::META_LIFETIME, true );
		$expires  = (int) get_post_meta( $post_id, TLST_Post_Type::META_EXPIRES, true );

		if ( $post && in_array( $post->post_status, array( 'draft', 'pending', 'auto-draft' ), true ) && $lifetime > 0 ) {
			/* translators: %s: duration such as "1 day". */
			echo esc_html( sprintf( __( '%s after publishing', 'tlloancy-stories' ), human_time_diff( 0, $lifetime ) ) );
			return;
		}

		if ( $expires <= 0 ) {
			echo '<span aria-hidden="true">—</span><span class="screen-reader-text">' . esc_html__( 'Never', 'tlloancy-stories' ) . '</span>';
			return;
		}

		$date = wp_date( get_option( 'date_format' ) . ' ' . get_option( 'time_format' ), $expires );
		if ( $expires <= time() ) {
			echo '<strong>' . esc_html__( 'Ended', 'tlloancy-stories' ) . '</strong><br>' . esc_html( $date );
			return;
		}
		echo esc_html( $date );
	}

	/**
	 * @param string[] $links Links.
	 * @return string[]
	 */
	public static function plugin_links( $links ) {
		$url = admin_url( 'edit.php?post_type=' . TLST_Post_Type::POST_TYPE );
		array_unshift( $links, '<a href="' . esc_url( $url ) . '">' . esc_html__( 'Stories', 'tlloancy-stories' ) . '</a>' );
		return $links;
	}
}
