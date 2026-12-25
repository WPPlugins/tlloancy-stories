<?php
/**
 * Story bar block, slide block, shortcode and editor assets.
 *
 * @package Tlloancy_Stories
 */

if ( ! defined( 'ABSPATH' ) ) {
	exit;
}

class TLST_Blocks {

	const BAR_BLOCK = 'tlloancy-stories/story-bar';
	const SHORTCODE = 'tlloancy_stories';

	/**
	 * Bubbles above the fold load right away; the rest wait for scrolling.
	 */
	const EAGER_COVERS = 5;

	public static function init() {
		add_action( 'init', array( __CLASS__, 'register' ) );
		add_action( 'enqueue_block_editor_assets', array( __CLASS__, 'story_editor_assets' ) );
		add_action( 'wp_enqueue_scripts', array( __CLASS__, 'shortcode_assets' ) );
	}

	public static function register() {
		$deps_editor = array( 'wp-blocks', 'wp-element', 'wp-block-editor', 'wp-components', 'wp-data', 'wp-core-data', 'wp-i18n', 'wp-server-side-render' );

		wp_register_script( 'tlst-story-bar-editor', TLST_URL . 'blocks/story-bar/edit.js', $deps_editor, TLST_VERSION, true );
		wp_register_script(
			'tlst-viewer',
			TLST_URL . 'blocks/story-bar/view.js',
			array(),
			TLST_VERSION,
			array(
				'in_footer' => true,
				'strategy'  => 'defer',
			)
		);
		wp_register_style( 'tlst-story-bar', TLST_URL . 'blocks/story-bar/style.css', array(), TLST_VERSION );
		wp_register_style( 'tlst-story-bar-editor', TLST_URL . 'blocks/story-bar/editor.css', array(), TLST_VERSION );

		wp_register_script( 'tlst-slide-editor', TLST_URL . 'blocks/slide/edit.js', array_merge( $deps_editor, array( 'wp-media-utils' ) ), TLST_VERSION, true );
		wp_register_script( 'tlst-story-panel', TLST_URL . 'assets/story-panel.js', array( 'wp-plugins', 'wp-editor', 'wp-element', 'wp-components', 'wp-data', 'wp-core-data', 'wp-i18n', 'wp-date' ), TLST_VERSION, true );
		wp_register_style( 'tlst-slide-editor', TLST_URL . 'blocks/slide/editor.css', array(), TLST_VERSION );
		wp_register_style( 'tlst-story-editor', TLST_URL . 'assets/story-editor.css', array(), TLST_VERSION );

		wp_set_script_translations( 'tlst-story-bar-editor', 'tlloancy-stories' );
		wp_set_script_translations( 'tlst-slide-editor', 'tlloancy-stories' );
		wp_set_script_translations( 'tlst-story-panel', 'tlloancy-stories' );

		register_block_type( TLST_DIR . 'blocks/story-bar' );
		register_block_type( TLST_DIR . 'blocks/slide' );

		add_shortcode( self::SHORTCODE, array( __CLASS__, 'shortcode' ) );
	}

	/**
	 * Slide editing and the expiry panel only exist on the story screen.
	 */
	public static function story_editor_assets() {
		$screen = function_exists( 'get_current_screen' ) ? get_current_screen() : null;
		if ( ! $screen || TLST_Post_Type::POST_TYPE !== $screen->post_type ) {
			return;
		}
		wp_enqueue_script( 'tlst-slide-editor' );
		wp_enqueue_script( 'tlst-story-panel' );
		wp_enqueue_style( 'tlst-story-editor' );
	}

	/**
	 * Classic themes print the shortcode after the head, so load its stylesheet early when the page uses it.
	 */
	public static function shortcode_assets() {
		if ( ! is_singular() ) {
			return;
		}
		$post = get_post();
		if ( $post && has_shortcode( (string) $post->post_content, self::SHORTCODE ) ) {
			wp_enqueue_style( 'tlst-story-bar' );
		}
	}

	/**
	 * [tlloancy_stories group="menu" layout="circles" size="72" limit="12" titles="yes" justify="left"]
	 *
	 * @param array|string $atts Shortcode attributes.
	 * @return string
	 */
	public static function shortcode( $atts ) {
		$atts = shortcode_atts(
			array(
				'group'   => '',
				'layout'  => 'circles',
				'size'    => 72,
				'limit'   => 12,
				'titles'  => 'yes',
				'justify' => 'left',
			),
			$atts,
			self::SHORTCODE
		);

		return render_block(
			array(
				'blockName'    => self::BAR_BLOCK,
				'attrs'        => array(
					'group'     => sanitize_title( $atts['group'] ),
					'layout'    => ( 'cards' === $atts['layout'] ) ? 'cards' : 'circles',
					'size'      => absint( $atts['size'] ),
					'limit'     => absint( $atts['limit'] ),
					'showTitle' => ! in_array( strtolower( (string) $atts['titles'] ), array( 'no', '0', 'false' ), true ),
					'justify'   => ( 'center' === $atts['justify'] ) ? 'center' : 'left',
				),
				'innerBlocks'  => array(),
				'innerHTML'    => '',
				'innerContent' => array(),
			)
		);
	}

	/**
	 * Markup of the story bar.
	 *
	 * @param array $attributes Block attributes.
	 * @return string
	 */
	public static function render_bar( $attributes ) {
		$layout     = ( isset( $attributes['layout'] ) && 'cards' === $attributes['layout'] ) ? 'cards' : 'circles';
		$size       = isset( $attributes['size'] ) ? (int) $attributes['size'] : 72;
		$size       = max( 48, min( 128, $size ? $size : 72 ) );
		$limit      = isset( $attributes['limit'] ) ? (int) $attributes['limit'] : 12;
		$group      = isset( $attributes['group'] ) ? (string) $attributes['group'] : '';
		$show_title = ! isset( $attributes['showTitle'] ) || (bool) $attributes['showTitle'];
		$centered   = isset( $attributes['justify'] ) && 'center' === $attributes['justify'];
		$ring       = isset( $attributes['ringColor'] ) ? TLST_Stories::css_color( (string) $attributes['ringColor'] ) : '';

		$stories = TLST_Stories::active( $group, $limit );
		if ( ! $stories ) {
			return '';
		}

		$style = '--tlst-size:' . $size . 'px;';
		if ( '' !== $ring ) {
			$style .= '--tlst-ring:' . $ring . ';';
		}

		$classes = 'tlst-bar is-layout-' . $layout;
		if ( $centered ) {
			$classes .= ' is-centered';
		}
		if ( ! $show_title ) {
			$classes .= ' hide-titles';
		}

		$items   = '';
		$payload = array();
		foreach ( $stories as $index => $story ) {
			$items .= self::item( $story, $layout, $size, $index < self::EAGER_COVERS );

			$data = $story;
			unset( $data['coverId'], $data['coverColor'] );
			$payload[] = $data;
		}

		$json = wp_json_encode(
			array(
				'stories' => $payload,
				'i18n'    => self::viewer_strings(),
			),
			JSON_HEX_TAG | JSON_HEX_AMP | JSON_HEX_APOS | JSON_HEX_QUOT | JSON_UNESCAPED_UNICODE | JSON_UNESCAPED_SLASHES
		);

		$wrapper = get_block_wrapper_attributes(
			array(
				'class' => $classes,
				'style' => $style,
			)
		);

		return sprintf(
			'<div %1$s><ul class="tlst-bar__list">%2$s</ul><script type="application/json" class="tlst-bar__data">%3$s</script></div>',
			$wrapper,
			$items,
			$json
		);
	}

	/**
	 * @param array  $story  Story.
	 * @param string $layout circles or cards.
	 * @param int    $size   Bubble diameter in pixels; cards are 1.75 times wider.
	 * @param bool   $eager  Load the cover right away.
	 * @return string
	 */
	private static function item( $story, $layout, $size, $eager ) {
		$cards = ( 'cards' === $layout );
		$width = $cards ? (int) round( $size * 1.75 ) : $size;

		$cover = '';
		if ( $story['coverId'] ) {
			$cover = wp_get_attachment_image(
				$story['coverId'],
				$cards ? 'medium_large' : ( $size > 75 ? 'medium' : 'thumbnail' ),
				false,
				array(
					'class'    => 'tlst-bar__img',
					'alt'      => '',
					'loading'  => $eager ? false : 'lazy',
					'decoding' => 'async',
					'sizes'    => $width . 'px',
				)
			);
		}
		if ( '' === $cover ) {
			$initial = function_exists( 'mb_substr' ) ? mb_substr( $story['title'], 0, 1 ) : substr( $story['title'], 0, 1 );
			$style   = ( '' !== $story['coverColor'] ) ? ' style="background:' . esc_attr( $story['coverColor'] ) . '"' : '';
			$cover   = '<span class="tlst-bar__initial"' . $style . ' aria-hidden="true">' . esc_html( $initial ) . '</span>';
		}

		return sprintf(
			'<li class="tlst-bar__item" data-story="%1$d" data-expires="%2$d"><button type="button" class="tlst-bar__button" aria-haspopup="dialog"><span class="tlst-bar__cover">%3$s</span><span class="tlst-bar__title">%4$s</span></button></li>',
			(int) $story['id'],
			(int) $story['expires'],
			$cover,
			esc_html( $story['title'] )
		);
	}

	/**
	 * Viewer labels, sent with the stories so the front end needs no translation library.
	 *
	 * @return array
	 */
	private static function viewer_strings() {
		return array(
			'close'    => __( 'Close', 'tlloancy-stories' ),
			'pause'    => __( 'Pause', 'tlloancy-stories' ),
			'play'     => __( 'Play', 'tlloancy-stories' ),
			'mute'     => __( 'Mute', 'tlloancy-stories' ),
			'unmute'   => __( 'Unmute', 'tlloancy-stories' ),
			'share'    => __( 'Share', 'tlloancy-stories' ),
			'copied'   => __( 'Link copied', 'tlloancy-stories' ),
			'previous' => __( 'Previous', 'tlloancy-stories' ),
			'next'     => __( 'Next', 'tlloancy-stories' ),
			/* translators: 1: slide number, 2: number of slides. */
			'position' => __( 'Slide %1$s of %2$s', 'tlloancy-stories' ),
		);
	}
}
