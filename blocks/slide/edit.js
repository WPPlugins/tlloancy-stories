(function (wp) {
	'use strict';

	var el = wp.element.createElement;
	var Fragment = wp.element.Fragment;
	var __ = wp.i18n.__;
	var sprintf = wp.i18n.sprintf;
	var be = wp.blockEditor;
	var c = wp.components;
	var useSelect = wp.data.useSelect;
	var useDispatch = wp.data.useDispatch;
	var createBlock = wp.blocks.createBlock;

	var NAME = 'tlloancy-stories/slide';
	var ALLOWED = ['image', 'video'];
	var ACCEPT = 'image/*,video/*';

	function typeOf(media) {
		if (!media) {
			return '';
		}
		if (media.type === 'image' || media.type === 'video') {
			return media.type;
		}
		var main = String(media.mime || media.mime_type || '').split('/')[0];
		return main === 'image' || main === 'video' ? main : '';
	}

	function mediaAttributes(media) {
		return {
			mediaId: media.id,
			mediaType: typeOf(media),
			posterId: 0,
			focalPoint: undefined,
			textOnly: false
		};
	}

	function sourceOf(media, type) {
		if (!media) {
			return '';
		}
		var sizes = media.media_details && media.media_details.sizes;
		if (type === 'image' && sizes) {
			var size = sizes.large || sizes.medium_large || sizes.full;
			if (size && size.source_url) {
				return size.source_url;
			}
		}
		return media.source_url || '';
	}

	function Edit(props) {
		var a = props.attributes;
		var set = props.setAttributes;
		var clientId = props.clientId;
		var insertBlocks = useDispatch('core/block-editor').insertBlocks;

		var data = useSelect(
			function (select) {
				var editor = select('core/block-editor');
				var core = select('core');
				return {
					media: a.mediaId ? core.getMedia(a.mediaId, { context: 'view' }) : null,
					poster: a.posterId ? core.getMedia(a.posterId, { context: 'view' }) : null,
					index: editor.getBlockIndex(clientId),
					root: editor.getBlockRootClientId(clientId)
				};
			},
			[a.mediaId, a.posterId, clientId]
		);

		var type = a.mediaType || typeOf(data.media && { mime_type: data.media.mime_type });
		var hasMedia = a.mediaId > 0;
		var url = sourceOf(data.media, type);
		var posterUrl = sourceOf(data.poster, 'image') || (data.media && data.media.image && data.media.image.src) || '';
		var focal = a.focalPoint || { x: 0.5, y: 0.5 };
		var number = sprintf(
			/* translators: %d: slide number. */
			__('Slide %d', 'tlloancy-stories'),
			data.index + 1
		);

		function onSelect(media) {
			if (media && media.id) {
				set(mediaAttributes(media));
			}
		}

		function onSelectMany(list) {
			if (!Array.isArray(list)) {
				onSelect(list);
				return;
			}
			if (!list.length || !list.every(function (m) { return m && m.id; })) {
				return;
			}
			set(mediaAttributes(list[0]));
			if (list.length > 1) {
				insertBlocks(
					list.slice(1).map(function (m) {
						return createBlock(NAME, mediaAttributes(m));
					}),
					data.index + 1,
					data.root,
					false
				);
			}
		}

		function clear() {
			set({ mediaId: 0, mediaType: '', posterId: 0, focalPoint: undefined, textOnly: false });
		}

		var empty = !hasMedia && !a.textOnly;
		var blockProps = be.useBlockProps({
			className: empty ? 'tlst-slide-placeholder' : 'tlst-slide' + (hasMedia ? ' has-media' : '') + (a.textOnly ? ' is-text-only' : '')
		});

		if (empty) {
			return el(
				'div',
				blockProps,
				el(
					be.MediaPlaceholder,
					{
						icon: 'format-image',
						labels: {
							title: number,
							instructions: __('Upload or pick images and videos. Each file becomes its own slide.', 'tlloancy-stories')
						},
						accept: ACCEPT,
						allowedTypes: ALLOWED,
						multiple: true,
						onSelect: onSelectMany
					},
					el(
						c.Button,
						{
							variant: 'secondary',
							onClick: function () {
								set({ textOnly: true });
							}
						},
						__('Text only', 'tlloancy-stories')
					)
				)
			);
		}

		var visual = null;
		if (hasMedia && !data.media) {
			visual = el('div', { className: 'tlst-slide__loading' }, el(c.Spinner));
		} else if (hasMedia && type === 'video') {
			visual = el('video', {
				className: 'tlst-slide__media',
				src: url,
				poster: posterUrl || undefined,
				muted: true,
				playsInline: true,
				preload: 'metadata'
			});
		} else if (hasMedia) {
			visual = el('img', {
				className: 'tlst-slide__media',
				src: url,
				alt: '',
				style: { objectPosition: focal.x * 100 + '% ' + focal.y * 100 + '%' }
			});
		}

		var toolbar = el(
			be.BlockControls,
			{ group: 'other' },
			el(be.MediaReplaceFlow, {
				mediaId: a.mediaId,
				mediaURL: url,
				allowedTypes: ALLOWED,
				accept: ACCEPT,
				onSelect: onSelect,
				name: hasMedia ? __('Replace', 'tlloancy-stories') : __('Add media', 'tlloancy-stories')
			}),
			el(c.ToolbarButton, { onClick: clear }, hasMedia ? __('Remove media', 'tlloancy-stories') : __('Start over', 'tlloancy-stories'))
		);

		var slidePanel = el(
			c.PanelBody,
			{ title: __('Slide', 'tlloancy-stories') },
			type === 'video' && hasMedia
				? el('p', { className: 'components-base-control__help' }, __('Videos play to the end, up to 60 seconds.', 'tlloancy-stories'))
				: el(c.RangeControl, {
						__nextHasNoMarginBottom: true,
						__next40pxDefaultSize: true,
						label: __('Display time (seconds)', 'tlloancy-stories'),
						min: 2,
						max: 30,
						value: a.duration,
						onChange: function (value) {
							set({ duration: value || 5 });
						}
					}),
			hasMedia && type === 'image' && url
				? el(c.FocalPointPicker, {
						__nextHasNoMarginBottom: true,
						label: __('Focus point', 'tlloancy-stories'),
						help: __('Stays visible when the image is cropped to the 9:16 screen.', 'tlloancy-stories'),
						url: url,
						value: focal,
						onChange: function (value) {
							set({ focalPoint: value });
						}
					})
				: null,
			hasMedia && type === 'video'
				? el(
						be.MediaUploadCheck,
						null,
						el(be.MediaUpload, {
							allowedTypes: ['image'],
							value: a.posterId,
							onSelect: function (media) {
								set({ posterId: media.id });
							},
							render: function (o) {
								return el(
									'div',
									{ className: 'tlst-slide__poster-control' },
									el(c.BaseControl.VisualLabel, null, __('Cover image', 'tlloancy-stories')),
									el('p', { className: 'components-base-control__help' }, __('Shown while the video loads.', 'tlloancy-stories')),
									el(
										c.Button,
										{ variant: 'secondary', onClick: o.open },
										a.posterId ? __('Replace cover image', 'tlloancy-stories') : __('Choose cover image', 'tlloancy-stories')
									),
									a.posterId
										? el(
												c.Button,
												{
													variant: 'link',
													isDestructive: true,
													onClick: function () {
														set({ posterId: 0 });
													}
												},
												__('Remove', 'tlloancy-stories')
											)
										: null
								);
							}
						})
					)
				: null
		);

		var buttonPanel = el(
			c.PanelBody,
			{ title: __('Button', 'tlloancy-stories') },
			el(c.TextControl, {
				__nextHasNoMarginBottom: true,
				__next40pxDefaultSize: true,
				label: __('Button text', 'tlloancy-stories'),
				placeholder: __('See the menu', 'tlloancy-stories'),
				value: a.ctaLabel,
				onChange: function (value) {
					set({ ctaLabel: value });
				}
			}),
			el(
				'div',
				{ className: 'tlst-slide__url' },
				el(be.URLInput, {
					label: __('Link', 'tlloancy-stories'),
					value: a.ctaUrl,
					onChange: function (value) {
						set({ ctaUrl: value });
					}
				})
			),
			el(c.ToggleControl, {
				__nextHasNoMarginBottom: true,
				label: __('Open in a new tab', 'tlloancy-stories'),
				checked: !!a.ctaNewTab,
				onChange: function (value) {
					set({ ctaNewTab: value });
				}
			}),
			(a.ctaLabel && !a.ctaUrl) || (!a.ctaLabel && a.ctaUrl)
				? el('p', { className: 'components-base-control__help' }, __('The button appears once it has both a text and a link.', 'tlloancy-stories'))
				: null
		);

		return el(
			Fragment,
			null,
			toolbar,
			el(be.InspectorControls, null, slidePanel, buttonPanel),
			el(
				'div',
				blockProps,
				el('span', { className: 'tlst-slide__badge' }, number),
				visual,
				el(
					'div',
					{ className: 'tlst-slide__overlay' },
					el(be.PlainText, {
						className: 'tlst-slide__caption',
						value: a.caption,
						placeholder: a.textOnly ? __('Write the text of this slide', 'tlloancy-stories') : __('Short text (optional)', 'tlloancy-stories'),
						'aria-label': __('Slide text', 'tlloancy-stories'),
						onChange: function (value) {
							set({ caption: value });
						}
					}),
					a.ctaLabel ? el('span', { className: 'tlst-slide__cta' }, a.ctaLabel) : null
				)
			)
		);
	}

	wp.blocks.registerBlockType(NAME, {
		edit: Edit,
		save: function () {
			return null;
		}
	});
})(window.wp);
