(function (wp) {
	'use strict';

	var el = wp.element.createElement;
	var __ = wp.i18n.__;
	var sprintf = wp.i18n.sprintf;
	var c = wp.components;
	var useSelect = wp.data.useSelect;
	var useEntityProp = wp.coreData.useEntityProp;
	var dates = wp.date;
	var Panel = wp.editor.PluginDocumentSettingPanel;

	var POST_TYPE = 'tlloancy_story';
	var HOUR = 3600;
	var PRESETS = { '24h': 24 * HOUR, '48h': 48 * HOUR, '7d': 7 * 24 * HOUR };

	function now() {
		return Math.floor(Date.now() / 1000);
	}

	function formatDate(timestamp) {
		var formats = dates.getSettings().formats;
		return dates.dateI18n(formats.datetime || 'F j, Y g:i a', timestamp * 1000);
	}

	function ExpiryPanel() {
		var post = useSelect(function (select) {
			var editor = select('core/editor');
			return {
				type: editor.getCurrentPostType(),
				date: editor.getEditedPostAttribute('date'),
				status: editor.getEditedPostAttribute('status'),
				floating: editor.isEditedPostDateFloating ? editor.isEditedPostDateFloating() : false
			};
		}, []);
		var metaPair = useEntityProp('postType', post.type, 'meta');

		if (post.type !== POST_TYPE) {
			return null;
		}

		var meta = metaPair[0] || {};
		var setMeta = metaPair[1];
		var lifetime = parseInt(meta._tlst_lifetime, 10) || 0;
		var fixed = parseInt(meta._tlst_expires_at, 10) || 0;

		var mode = 'never';
		Object.keys(PRESETS).forEach(function (key) {
			if (PRESETS[key] === lifetime) {
				mode = key;
			}
		});
		if (lifetime > 0 && mode === 'never') {
			mode = 'lifetime';
		} else if (!lifetime && fixed) {
			mode = 'date';
		}

		var options = [
			{ label: __('Never', 'tlloancy-stories'), value: 'never' },
			{ label: __('24 hours after publishing', 'tlloancy-stories'), value: '24h' },
			{ label: __('48 hours after publishing', 'tlloancy-stories'), value: '48h' },
			{ label: __('7 days after publishing', 'tlloancy-stories'), value: '7d' },
			{ label: __('On a date', 'tlloancy-stories'), value: 'date' }
		];
		if (mode === 'lifetime') {
			options.splice(4, 0, {
				/* translators: %d: number of hours. */
				label: sprintf(__('%d hours after publishing', 'tlloancy-stories'), Math.round(lifetime / HOUR)),
				value: 'lifetime'
			});
		}

		function update(next) {
			setMeta(Object.assign({}, meta, next));
		}

		function onMode(value) {
			if (value === 'never') {
				update({ _tlst_lifetime: 0, _tlst_expires_at: 0 });
			} else if (value === 'date') {
				update({ _tlst_lifetime: 0, _tlst_expires_at: fixed || now() + 7 * 24 * HOUR });
			} else if (PRESETS[value]) {
				update({ _tlst_lifetime: PRESETS[value], _tlst_expires_at: 0 });
			}
		}

		var published = post.status === 'publish' || post.status === 'future';
		var start = published && post.date && !post.floating ? Math.floor(dates.getDate(post.date).getTime() / 1000) : 0;
		var ends = 0;
		if (lifetime > 0 && start) {
			ends = start + lifetime;
		} else if (!lifetime && fixed) {
			ends = fixed;
		}

		var children = [
			el(c.SelectControl, {
				key: 'mode',
				__nextHasNoMarginBottom: true,
				__next40pxDefaultSize: true,
				label: __('Remove from the site', 'tlloancy-stories'),
				value: mode,
				options: options,
				onChange: onMode
			})
		];

		if (mode === 'date') {
			var timeFormat = (dates.getSettings().formats.time || '').toLowerCase();
			children.push(
				el(
					'div',
					{ key: 'picker', className: 'tlst-expiry__picker' },
					el(c.DateTimePicker, {
						currentDate: dates.date('Y-m-d\\TH:i:s', fixed * 1000),
						is12Hour: timeFormat.indexOf('a') !== -1,
						onChange: function (value) {
							if (value) {
								update({ _tlst_expires_at: Math.floor(dates.getDate(value).getTime() / 1000) });
							}
						}
					})
				)
			);
		}

		if (ends && ends <= now()) {
			children.push(
				el(
					c.Notice,
					{ key: 'ended', status: 'warning', isDismissible: false },
					__('This story has ended. It no longer appears on the site.', 'tlloancy-stories')
				)
			);
		} else if (ends) {
			children.push(
				el(
					'p',
					{ key: 'ends', className: 'components-base-control__help' },
					/* translators: %s: date and time. */
					sprintf(__('Leaves the site on %s.', 'tlloancy-stories'), formatDate(ends))
				)
			);
		} else if (lifetime > 0) {
			children.push(
				el('p', { key: 'count', className: 'components-base-control__help' }, __('The countdown starts when the story is published.', 'tlloancy-stories'))
			);
		}

		return el(
			Panel,
			{ name: 'tlst-expiry', title: __('Expiry', 'tlloancy-stories'), className: 'tlst-expiry' },
			children
		);
	}

	wp.plugins.registerPlugin('tlloancy-stories-expiry', { render: ExpiryPanel });
})(window.wp);
