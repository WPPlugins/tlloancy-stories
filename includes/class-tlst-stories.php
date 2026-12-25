<?php
/**
 * Active stories and their slides, ready for the bar and the viewer.
 *
 * @package Tlloancy_Stories
 */

if ( ! defined( 'ABSPATH' ) ) {
	exit;
}

class TLST_Stories {

	const MAX_STORIES     = 50;
	const VIDEO_MAX       = 60;
	const DEFAULT_SECONDS = 5;

	/**
	 * Published stories that have not expired, each with at least one slide.
	 *
	 * @param string $group Group slug, empty for every story.
	 * @param int    $limit Maximum number of stories.
	 * @return array[]
	 */
	public static function active( $group = '', $limit = 0 ) {
		$limit = ( $limit > 0 ) ? min( (int) $limit, self::MAX_STORIES ) : 20;

		$args = array(
			'post_type'              => TLST_Post_Type::POST_TYPE,
			'post_status'            => 'publish',
			'posts_per_page'         => $limit,
			'orderby'                => array(
				'menu_order' => 'ASC',
				'date'       => 'DESC',
			),
			'no_found_rows'          => true,
			'ignore_sticky_posts'    => true,
			'update_post_term_cache' => false,
			// phpcs:ignore WordPress.DB.SlowDBQuery.slow_db_query_meta_query -- Small indexed set of stories.
			'meta_query'             => array(
				'relation' => 'OR',
				array(
					'key'     => TLST_Post_Type::META_EXPIRES,
					'compare' => 'NOT EXISTS',
				),
				array(
					'key'     => TLST_Post_Type::META_EXPIRES,
					'value'   => 0,
					'compare' => '=',
					'type'    => 'NUMERIC',
				),
				array(
					'key'     => TLST_Post_Type::META_EXPIRES,
					'value'   => time(),
					'compare' => '>',
					'type'    => 'NUMERIC',
				),
			),
		);

		$group = sanitize_title( (string) $group );
		if ( '' !== $group ) {
			// phpcs:ignore WordPress.DB.SlowDBQuery.slow_db_query_tax_query -- Filters by one story group.
			$args['tax_query'] = array(
				array(
					'taxonomy' => TLST_Post_Type::TAXONOMY,
					'field'    => 'slug',
					'terms'    => $group,
				),
			);
		}

		$stories = array();
		foreach ( get_posts( $args ) as $post ) {
			$story = self::story( $post );
			if ( $story ) {
				$stories[] = $story;
			}
		}
		return $stories;
	}

	/**
	 * @param WP_Post $post Story.
	 * @return array|null
	 */
	public static function story( $post ) {
		$slides      = array();
		$cover_id    = (int) get_post_thumbnail_id( $post );
		$cover_color = '';

		foreach ( self::slide_blocks( $post->post_content ) as $attrs ) {
			$slide = self::slide( $attrs );
			if ( ! $slide ) {
				continue;
			}
			if ( ! $cover_id && ! empty( $slide['coverId'] ) ) {
				$cover_id = (int) $slide['coverId'];
			}
			if ( '' === $cover_color && '' !== $slide['bg'] ) {
				$cover_color = $slide['bg'];
			}
			unset( $slide['coverId'] );
			$slides[] = $slide;
		}

		if ( ! $slides ) {
			return null;
		}

		$title = html_entity_decode( wp_strip_all_tags( get_the_title( $post ) ), ENT_QUOTES, 'UTF-8' );

		return array(
			'id'       => (int) $post->ID,
			'title'    => $title,
			'modified' => (int) get_post_modified_time( 'U', true, $post ),
			'expires'  => (int) get_post_meta( $post->ID, TLST_Post_Type::META_EXPIRES, true ),
			'coverId'    => $cover_id,
			'coverColor' => $cover_color,
			'slides'     => $slides,
		);
	}

	/**
	 * Attributes of every slide block in a story, in order.
	 *
	 * @param string $content Post content.
	 * @return array[]
	 */
	public static function slide_blocks( $content ) {
		$out = array();
		foreach ( parse_blocks( (string) $content ) as $block ) {
			if ( TLST_Post_Type::SLIDE_BLOCK === $block['blockName'] ) {
				$out[] = is_array( $block['attrs'] ) ? $block['attrs'] : array();
			}
		}
		return $out;
	}

	/**
	 * One slide for the viewer. Returns null for an empty slide.
	 *
	 * @param array $a Block attributes.
	 * @return array|null
	 */
	public static function slide( $a ) {
		$media_id = isset( $a['mediaId'] ) ? absint( $a['mediaId'] ) : 0;
		$caption  = isset( $a['caption'] ) ? sanitize_textarea_field( (string) $a['caption'] ) : '';
		$duration = isset( $a['duration'] ) ? (int) $a['duration'] : self::DEFAULT_SECONDS;

		$slide = array(
			'type'     => 'text',
			'caption'  => $caption,
			'duration' => max( 2, min( 30, $duration ) ),
			'bg'       => self::color( $a, 'background' ),
			'color'    => self::color( $a, 'text' ),
		);

		if ( $media_id && wp_attachment_is( 'image', $media_id ) ) {
			$src = wp_get_attachment_image_src( $media_id, 'large' );
			if ( ! $src ) {
				return null;
			}
			$slide['type']    = 'image';
			$slide['src']     = $src[0];
			$slide['srcset']  = (string) wp_get_attachment_image_srcset( $media_id, 'large' );
			$slide['alt']     = trim( (string) get_post_meta( $media_id, '_wp_attachment_image_alt', true ) );
			$slide['focal']   = self::focal( $a );
			$slide['coverId'] = $media_id;
		} elseif ( $media_id && wp_attachment_is( 'video', $media_id ) ) {
			$url = wp_get_attachment_url( $media_id );
			if ( ! $url ) {
				return null;
			}
			$meta   = wp_get_attachment_metadata( $media_id );
			$length = ( is_array( $meta ) && ! empty( $meta['length'] ) ) ? (int) $meta['length'] : 0;

			$poster_id = isset( $a['posterId'] ) ? absint( $a['posterId'] ) : 0;
			if ( ! $poster_id ) {
				$poster_id = (int) get_post_thumbnail_id( $media_id );
			}
			$poster = $poster_id ? wp_get_attachment_image_url( $poster_id, 'large' ) : '';

			$slide['type']     = 'video';
			$slide['src']      = $url;
			$slide['mime']     = (string) get_post_mime_type( $media_id );
			$slide['poster']   = $poster ? $poster : '';
			$slide['duration'] = ( $length > 0 ) ? min( $length, self::VIDEO_MAX ) : self::VIDEO_MAX;
			$slide['alt']      = trim( (string) get_the_title( $media_id ) );
			$slide['coverId']  = $poster_id;
		} elseif ( '' === $caption && '' === $slide['bg'] ) {
			return null;
		}

		$label = isset( $a['ctaLabel'] ) ? sanitize_text_field( (string) $a['ctaLabel'] ) : '';
		$url   = isset( $a['ctaUrl'] ) ? esc_url_raw( (string) $a['ctaUrl'] ) : '';
		if ( '' !== $label && '' !== $url ) {
			$slide['cta'] = array(
				'label'  => $label,
				'url'    => $url,
				'newTab' => ! empty( $a['ctaNewTab'] ),
			);
		}

		return $slide;
	}

	/**
	 * CSS color from the block color supports: a theme preset or a custom value.
	 *
	 * @param array  $a    Block attributes.
	 * @param string $kind "background" or "text".
	 * @return string
	 */
	public static function color( $a, $kind ) {
		$preset = ( 'background' === $kind ) ? 'backgroundColor' : 'textColor';
		if ( ! empty( $a[ $preset ] ) && is_string( $a[ $preset ] ) ) {
			return 'var(--wp--preset--color--' . sanitize_key( $a[ $preset ] ) . ')';
		}
		if ( ! empty( $a['style']['color'][ $kind ] ) && is_string( $a['style']['color'][ $kind ] ) ) {
			return self::css_color( $a['style']['color'][ $kind ] );
		}
		return '';
	}

	/**
	 * @param string $value Color value.
	 * @return string
	 */
	public static function css_color( $value ) {
		$value = trim( $value );
		if ( 0 === strpos( $value, 'var:preset|color|' ) ) {
			return 'var(--wp--preset--color--' . sanitize_key( substr( $value, 17 ) ) . ')';
		}
		$hex = sanitize_hex_color( $value );
		if ( $hex ) {
			return $hex;
		}
		if ( preg_match( '/^(rgba?|hsla?)\(\s*[0-9.,%\s\/]+\)$/i', $value ) ) {
			return $value;
		}
		return '';
	}

	/**
	 * @param array $a Block attributes.
	 * @return string CSS object-position.
	 */
	public static function focal( $a ) {
		if ( empty( $a['focalPoint'] ) || ! is_array( $a['focalPoint'] ) ) {
			return '50% 50%';
		}
		$x = isset( $a['focalPoint']['x'] ) ? (float) $a['focalPoint']['x'] : 0.5;
		$y = isset( $a['focalPoint']['y'] ) ? (float) $a['focalPoint']['y'] : 0.5;
		$x = max( 0, min( 1, $x ) );
		$y = max( 0, min( 1, $y ) );
		return round( $x * 100, 2 ) . '% ' . round( $y * 100, 2 ) . '%';
	}
}
