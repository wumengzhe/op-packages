/* KWall Static View Bundle: global_lan_devices_0 (browser-cached, named context) */
var __KWL_C_global_lan_devices_0 = (window.kwlPopCtx ? window.kwlPopCtx('global_lan_devices_0') : ((window.__KWL_Q && window.__KWL_Q.global_lan_devices_0 && window.__KWL_Q.global_lan_devices_0.shift()) || { V: {}, R: {} }));
var _kwlT = window._kwlT || function(k) { return (window._KWL_I18N && window._KWL_I18N[k] != null) ? window._KWL_I18N[k] : k; };
(function() {
		var LIST_URL = '' + __KWL_C_global_lan_devices_0.V.url_lan_devices_list + '';
		var MODE_URL = '' + __KWL_C_global_lan_devices_0.V.url_lan_access_mode_save + '';
		var IFACE_URL = '' + __KWL_C_global_lan_devices_0.V.url_lan_ifaces_save + '';
		var SAVE_URL = '' + __KWL_C_global_lan_devices_0.V.url_lan_device_save + '';
		var SHUNT_URL = '' + __KWL_C_global_lan_devices_0.V.url_simple_shunt + '?tab=rules';

		var kwState = {
			mode: "default",
			lan_ifaces: [],
			avail_lan_ifaces: [],
			has_shunt_core: (__KWL_C_global_lan_devices_0.R.has_shunt_core),
			is_shunt_active: false,
			global_enabled: false,
			fakedns_enabled: false,
			udp_core_disabled: false,
			devices: [],
			node_options: [],
			filter: "all"
		};
		var kwToastTimer = null;

		function sanitizeNetStr(s, isPorts) {
			var v = String(s == null ? "" : s)
				.replace(/[\u200B-\u200D\uFEFF\u2060]/g, "")
				.replace(/\u3000/g, " ")
				.replace(/[\uFF10-\uFF19]/g, function(c) { return String.fromCharCode(c.charCodeAt(0) - 0xFEE0); })
				.replace(/[，、]/g, ",")
				.replace(/[。．]/g, ".")
				.replace(/：/g, ":")
				.replace(/；/g, ";")
				.replace(/／/g, "/");
			if (isPorts) {
				v = v.replace(/[—–－～~\-]/g, ":").replace(/;/g, ",").replace(/\s+/g, "").replace(/,+/g, ",").replace(/^,|,$/g, "");
			} else {
				v = v.trim().replace(/\s+/g, "");
			}
			return v;
		}

		function esc(s) {
			return String(s == null ? "" : s).replace(/[&<>"']/g, function(c) {
				return ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c];
			});
		}

		function showToast(msg, isWarn) {
			var el = document.getElementById("kw_dev_toast");
			if (!el) return;
			el.textContent = msg;
			el.className = "pw-pill " + (isWarn ? "pw-pill-amber" : "pw-pill-green");
			el.style.display = "inline-flex";
			if (kwToastTimer) clearTimeout(kwToastTimer);
			kwToastTimer = setTimeout(function() { el.style.display = "none"; }, 3800);
		}

		function syncUnsaved(res) {
			if (res && typeof res.uci_changes_count === "number" && window.L && L.ui && L.ui.changes && typeof L.ui.changes.setIndicator === "function") {
				try { L.ui.changes.setIndicator(res.uci_changes_count); } catch (e) {}
			}
		}

		function buildPolicyOptionsHtml(selectedVal) {
			var html = "";
			if (kwState.mode === "whitelist") {
				html += '<option value="default"' + (selectedVal === "default" ? ' selected="selected"' : '') + '>⚡ ' + _kwlT("Not Whitelisted (Kernel Direct)") + '</option>';
				html += '<option value="kernel_whitelist"' + (selectedVal === "kernel_whitelist" ? ' selected="selected"' : '') + '>✓ ' + _kwlT("Allow Proxy (Follow Global / Shunt)") + '</option>';
				html += '<option value="kernel_game_mode"' + (selectedVal === "kernel_game_mode" ? ' selected="selected"' : '') + '>🚀 ' + _kwlT("Game Console Accel (Full-Port 1:65535 + Real DNS)") + '</option>';
				html += '<option value="kernel_port_exempt"' + (selectedVal === "kernel_port_exempt" ? ' selected="selected"' : '') + '>🎮 ' + _kwlT("Allow Web (80,443) · High Ports Direct (NAT1)") + '</option>';
			} else {
				html += '<option value="default"' + (selectedVal === "default" ? ' selected="selected"' : '') + '>🌐 ' + _kwlT("Follow Global / Default Shunt") + '</option>';
				html += '<option value="kernel_game_mode"' + (selectedVal === "kernel_game_mode" ? ' selected="selected"' : '') + '>🚀 ' + _kwlT("Game Console Accel (Full-Port 1:65535 + Real DNS)") + '</option>';
				html += '<option value="kernel_bypass"' + (selectedVal === "kernel_bypass" ? ' selected="selected"' : '') + '>⚡ ' + _kwlT("Kernel Direct Bypass (NAS / PT / IoT)") + '</option>';
				html += '<option value="kernel_port_exempt"' + (selectedVal === "kernel_port_exempt" ? ' selected="selected"' : '') + '>🎮 ' + _kwlT("Gaming Port Bypass (Proxy 80,443 · UDP Direct)") + '</option>';
			}

			if (kwState.has_shunt_core && kwState.node_options.length > 0) {
				var baseItems = [];
				var byGrp = {};
				var grpOrder = [];
				kwState.node_options.forEach(function(it) {
					var val = "shunt:" + it.key;
					var entry = { val: val, label: it.label, group: it.group || "" };
					if (!entry.group) {
						baseItems.push(entry);
					} else {
						if (!byGrp[entry.group]) { byGrp[entry.group] = []; grpOrder.push(entry.group); }
						byGrp[entry.group].push(entry);
					}
				});
				var grpTitle = (kwState.mode === "whitelist")
					? "" + _kwlT("Whitelist + Pin Simple Shunt Outbound") + ""
					: "" + _kwlT("Simple Shunt Device Outbound (Zero Extra RAM)") + "";
				html += '<optgroup label="' + esc(grpTitle) + '">';
				baseItems.forEach(function(e) {
					html += '<option value="' + esc(e.val) + '"' + (selectedVal === e.val ? ' selected="selected"' : '') + '>🔀 ' + esc(e.label) + '</option>';
				});
				html += '</optgroup>';
				grpOrder.forEach(function(g) {
					html += '<optgroup label="🔀 ' + esc(g) + '">';
					byGrp[g].forEach(function(e) {
						html += '<option value="' + esc(e.val) + '"' + (selectedVal === e.val ? ' selected="selected"' : '') + '>' + esc(e.label) + '</option>';
					});
					html += '</optgroup>';
				});
			}
			return html;
		}

		function deriveCurrentSelectValue(d) {
			if (d.kernel_policy === "port_exempt") return "kernel_port_exempt";
			if (d.shunt_node && d.kernel_policy !== "bypass") {
				if (kwState.mode !== "whitelist" || d.kernel_policy === "whitelist" || d.kernel_policy === "game_mode" || d.game_mode) {
					return "shunt:" + d.shunt_node;
				}
			}
			if (d.kernel_policy === "game_mode" || d.game_mode) return "kernel_game_mode";
			if (kwState.mode === "whitelist") {
				if (d.kernel_policy !== "whitelist") return "default";
				return "kernel_whitelist";
			} else {
				if (d.kernel_policy === "bypass") return "kernel_bypass";
				return "default";
			}
		}

		function renderEffectivePathHtml(d) {
			var parts = [];
			var isGame = (d.kernel_policy === "game_mode" || !!d.game_mode);
			if (isGame) {
				var gmTip = "" + _kwlT("Escalates non-CN TCP & UDP to full 1:65535 ports in kernel (even when global ports are restricted to common web ports) while keeping Mainland China & LAN traffic 100% direct") + "";
				parts.push('<span class="pw-pill pw-pill-blue" title="' + esc(gmTip) + '">🚀 ' + _kwlT("Full-Port 1:65535") + ' (' + (kwState.udp_core_disabled ? 'TCP' : 'TCP+UDP') + ')</span>');
				if (kwState.udp_core_disabled) {
					parts.push('<span class="pw-pill pw-pill-amber" title="' + _kwlT("Global UDP Proxy is currently disabled or current node does not support UDP") + '">⚠ ' + _kwlT("UDP Proxy Off") + '</span>');
				}
				if (d.shunt_node_label) {
					var clsG = d.shunt_node === "_direct" ? "pw-pill-green" : (d.shunt_node === "_blackhole" ? "pw-pill-red" : "pw-pill-purple");
					parts.push('<span style="opacity:0.65;">→</span> <span class="pw-pill ' + clsG + '">🔀 ' + esc(d.shunt_node_label) + '</span>');
				} else {
					parts.push('<span style="opacity:0.65;">→</span> <span class="pw-pill pw-pill-slate">' + _kwlT("Default Shunt / Global") + '</span>');
				}
			} else if (kwState.mode === "whitelist") {
				if (d.kernel_policy === "port_exempt") {
					var tp = d.tcp_ports || "80,443";
					var up = (!d.udp_ports || d.udp_ports === "disable") ? "" + _kwlT("Direct") + "" : d.udp_ports;
					parts.push('<span class="pw-pill pw-pill-amber">🎮 ' + _kwlT("Whitelisted") + ' (TCP ' + esc(tp) + ' / UDP ' + esc(up) + ')</span>');
					if (d.shunt_node_label) {
						parts.push('<span style="opacity:0.65;">→</span> <span class="pw-pill pw-pill-blue">🔀 ' + esc(d.shunt_node_label) + '</span>');
					}
				} else if (d.kernel_policy === "whitelist") {
					parts.push('<span class="pw-pill pw-pill-green">✓ ' + _kwlT("Whitelisted") + '</span>');
					if (d.shunt_node_label) {
						var cls = d.shunt_node === "_direct" ? "pw-pill-slate" : (d.shunt_node === "_blackhole" ? "pw-pill-red" : "pw-pill-blue");
						parts.push('<span style="opacity:0.65;">→</span> <span class="pw-pill ' + cls + '">🔀 ' + esc(d.shunt_node_label) + '</span>');
					} else {
						parts.push('<span style="opacity:0.65;">→</span> <span class="pw-pill pw-pill-slate">' + _kwlT("Default Shunt / Global") + '</span>');
					}
				} else {
					parts.push('<span class="pw-pill pw-pill-slate">⚡ ' + _kwlT("Kernel Direct (Unwhitelisted)") + '</span>');
				}
			} else {
				if (d.kernel_policy === "bypass") {
					parts.push('<span class="pw-pill pw-pill-green">⚡ ' + _kwlT("Kernel Direct Bypass (FlowOffload / NAT1)") + '</span>');
				} else if (d.kernel_policy === "port_exempt") {
					var tp2 = d.tcp_ports || "80,443";
					var up2 = (!d.udp_ports || d.udp_ports === "disable") ? "" + _kwlT("Direct") + "" : d.udp_ports;
					parts.push('<span class="pw-pill pw-pill-amber">🎮 TCP ' + esc(tp2) + ' / UDP ' + esc(up2) + '</span>');
					if (d.shunt_node_label) {
						parts.push('<span style="opacity:0.65;">→</span> <span class="pw-pill pw-pill-blue">🔀 ' + esc(d.shunt_node_label) + '</span>');
					} else {
						parts.push('<span style="opacity:0.65;">→</span> <span class="pw-pill pw-pill-slate">' + _kwlT("Default Shunt") + '</span>');
					}
				} else if (d.shunt_node_label) {
					var cls2 = d.shunt_node === "_direct" ? "pw-pill-green" : (d.shunt_node === "_blackhole" ? "pw-pill-red" : "pw-pill-blue");
					parts.push('<span class="pw-pill ' + cls2 + '">🔀 ' + esc(d.shunt_node_label) + '</span>');
					if (!kwState.is_shunt_active && kwState.has_shunt_core) {
						parts.push('<a href="' + SHUNT_URL + '" class="pw-pill pw-pill-amber" style="text-decoration:none;" title="' + _kwlT("Simple Shunt is not currently selected as the active global node") + '">⚠ ' + _kwlT("Enable Simple Shunt") + ' →</a>');
					}
				} else {
					parts.push('<span class="pw-pill pw-pill-slate">🌐 ' + _kwlT("Follow Global / Default Shunt") + '</span>');
				}
			}

			if (Array.isArray(d.other_shunt_rules) && d.other_shunt_rules.length > 0) {
				var names = d.other_shunt_rules.join(", ");
				if (d.effective_kernel_blocked) {
					parts.push('<a href="' + SHUNT_URL + '" class="pw-pill pw-pill-amber" style="text-decoration:none;" title="' + _kwlT("Kernel bypass takes precedence before traffic reaches this Simple Shunt rule") + '">⚠ ' + _kwlT("Shunt Rule Shadowed") + ': ' + esc(names) + '</a>');
				} else {
					parts.push('<a href="' + SHUNT_URL + '" class="pw-pill pw-pill-purple" style="text-decoration:none;">📌 ' + esc(names) + '</a>');
				}
			}
			if (d.no_fakeip && !d.effective_kernel_blocked) {
				parts.push('<span class="pw-pill pw-pill-amber" title="' + _kwlT("Skips 198.18.x.x FakeIP and returns real DNS IPs directly (ideal for PS5/Switch/Xbox; reconnect Wi-Fi once after toggling)") + '">🛡 ' + _kwlT("Real DNS (No FakeIP)") + '</span>');
			}
			return '<div style="display:flex;flex-wrap:wrap;align-items:center;gap:5px;">' + parts.join("") + '</div>';
		}

		function syncModeCardsAndStats() {
			var isWl = (kwState.mode === "whitelist");
			var cDef = document.getElementById("kw_mode_card_default");
			var cWl = document.getElementById("kw_mode_card_whitelist");
			var bDef = document.getElementById("kw_mode_badge_default");
			var bWl = document.getElementById("kw_mode_badge_whitelist");
			if (cDef) cDef.classList.toggle("is-active", !isWl);
			if (cWl) cWl.classList.toggle("is-active", isWl);
			if (bDef) bDef.style.display = !isWl ? "inline-flex" : "none";
			if (bWl) {
				bWl.style.display = isWl ? "inline-flex" : "none";
				bWl.className = "pw-pill pw-pill-green";
			}

			var onlineCnt = 0, bypassCnt = 0, wlCnt = 0, gameCnt = 0, portCnt = 0, shuntCnt = 0, noFakeCnt = 0;
			kwState.devices.forEach(function(d) {
				if (d.online) onlineCnt++;
				if (d.kernel_policy === "bypass") bypassCnt++;
				if (d.kernel_policy === "whitelist") wlCnt++;
				if (d.kernel_policy === "game_mode" || d.game_mode) { gameCnt++; wlCnt++; }
				if (d.kernel_policy === "port_exempt") { portCnt++; wlCnt++; }
				if (d.shunt_node) shuntCnt++;
				if (d.no_fakeip && !d.effective_kernel_blocked) noFakeCnt++;
			});

			var pills = [];
			pills.push('<span class="pw-pill pw-pill-blue">' + _kwlT("LAN Devices") + ': ' + onlineCnt + '</span>');
			if (isWl) {
				pills.push('<span class="pw-pill pw-pill-green">✓ ' + _kwlT("Whitelisted") + ': ' + wlCnt + '</span>');
			} else {
				pills.push('<span class="pw-pill pw-pill-green">⚡ ' + _kwlT("Kernel Direct Bypass") + ': ' + bypassCnt + '</span>');
			}
			if (gameCnt > 0) {
				pills.push('<span class="pw-pill pw-pill-blue">🚀 ' + _kwlT("Game Accel") + ': ' + gameCnt + '</span>');
			}
			if (portCnt > 0) {
				pills.push('<span class="pw-pill pw-pill-amber">🎮 ' + _kwlT("Port Exempt") + ': ' + portCnt + '</span>');
			}
			if (noFakeCnt > 0) {
				pills.push('<span class="pw-pill pw-pill-amber">🛡 ' + _kwlT("No FakeIP") + ': ' + noFakeCnt + '</span>');
			}
			if (kwState.has_shunt_core) {
				pills.push('<span class="pw-pill pw-pill-purple">🔀 ' + _kwlT("Shunt Device Rules") + ': ' + shuntCnt + '</span>');
			}
			var statBox = document.getElementById("kw_dev_stat_pills");
			if (statBox) statBox.innerHTML = pills.join(" ");

			var addSel = document.getElementById("kw_add_policy");
			if (addSel) {
				var defAdd = isWl ? "kernel_whitelist" : "kernel_bypass";
				addSel.innerHTML = buildPolicyOptionsHtml(defAdd);
			}
		}

		window.kwSetFilter = function(flt) {
			kwState.filter = flt || "all";
			document.querySelectorAll(".kw-filter-chip").forEach(function(btn) {
				btn.classList.toggle("is-on", btn.getAttribute("data-flt") === kwState.filter);
			});
			window.kwRenderDeviceTable();
		};

		window.kwRenderDeviceTable = function() {
			var tbody = document.getElementById("kw_dev_tbody");
			if (!tbody) return;
			var q = (document.getElementById("kw_dev_search")?.value || "").trim().toLowerCase();
			var rows = kwState.devices.filter(function(d) {
				var hasCfg = (d.kernel_policy && d.kernel_policy !== "none") || !!d.no_fakeip || !!d.shunt_node || (d.other_shunt_rules && d.other_shunt_rules.length > 0);
				if (kwState.filter === "configured" && !hasCfg) return false;
				if (kwState.filter === "kernel" && (!d.kernel_policy || d.kernel_policy === "none")) return false;
				if (kwState.filter === "shunt" && !d.shunt_node && !(d.other_shunt_rules && d.other_shunt_rules.length > 0)) return false;
				if (q) {
					var hay = ((d.name || "") + " " + (d.ip || "") + " " + (d.mac || "") + " " + (d.source || "") + " " + (d.shunt_node_label || "")).toLowerCase();
					if (hay.indexOf(q) === -1) return false;
				}
				return true;
			});

			if (!rows.length) {
				tbody.innerHTML = '<tr class="tr placeholder"><td class="td" colspan="4" style="text-align:center;padding:18px;opacity:0.7;">' + _kwlT("No matching LAN devices found.") + '</td></tr>';
				return;
			}

			tbody.innerHTML = rows.map(function(d, idx) {
				var curVal = deriveCurrentSelectValue(d);
				var dotColor = d.online ? "#16a34a" : "#94a3b8";
				var dotTitle = d.online ? "" + _kwlT("Online in DHCP/ARP") + "" : "" + _kwlT("Configured Offline Rule") + "";
				var titleTxt = d.name || d.ip || d.source;
				var idParts = [];
				if (d.ip) idParts.push('<code style="font-size:12px;">' + esc(d.ip) + '</code>');
				if (d.mac) idParts.push('<span style="font-family:ui-monospace,SFMono-Regular,Menlo,monospace;font-size:11.5px;opacity:0.8;">' + esc(d.mac) + '</span>');
				if (!d.ip && !d.mac && d.source) idParts.push('<code style="font-size:12px;">' + esc(d.source) + '</code>');
				if (d.rule_by_dynamic_ip) {
					var rebindBtn = d.mac
						? (' <button type="button" class="btn cbi-button cbi-button-action" style="margin:0 !important;padding:0 6px;font-size:10.5px;line-height:1.5;" data-mac="' + esc(d.mac) + '" data-name="' + esc(d.name || "") + '" data-pol="' + esc(curVal) + '" data-tp="' + esc(d.tcp_ports || "80,443") + '" data-up="' + esc(d.udp_ports || "disable") + '" onclick="kwRebindDeviceToMac(this)">' + _kwlT("Bind MAC") + '</button>')
						: '';
					idParts.push('<div style="margin-top:2px;display:flex;flex-wrap:wrap;align-items:center;gap:4px;"><span class="pw-pill pw-pill-amber" style="font-size:10.5px;" title="' + _kwlT("This policy matches a non-static DHCP IPv4 address and may drift after lease renewal. Bind by MAC or add a Static DHCP Lease.") + '">⚠ ' + _kwlT("Dynamic IP") + '</span>' + rebindBtn + '</div>');
				}

				var portEditor = "";
				if (curVal === "kernel_port_exempt") {
					var tpVal = d.tcp_ports || "80,443";
					var upVal = (!d.udp_ports || d.udp_ports === "disable") ? "" : d.udp_ports;
					portEditor = '<div class="kw-port-box">'
						+ '<span>' + _kwlT("Proxied TCP") + ':</span>'
						+ '<input type="text" class="cbi-input-text kw-tp-inp" style="width:96px !important;margin:0 !important;padding:1px 6px;font-size:11.5px;" value="' + esc(tpVal) + '" placeholder="80,443" />'
						+ '<span>' + _kwlT("Proxied UDP") + ':</span>'
						+ '<input type="text" class="cbi-input-text kw-up-inp" style="width:96px !important;margin:0 !important;padding:1px 6px;font-size:11.5px;" value="' + esc(upVal) + '" placeholder="' + _kwlT("Empty = All Direct") + '" />'
						+ '<button type="button" class="btn cbi-button cbi-button-apply" style="margin:0 !important;padding:1px 8px;font-size:11.5px;" data-src="' + esc(d.source) + '" data-name="' + esc(d.name || "") + '" onclick="kwSavePortExempt(this)">' + _kwlT("Save Ports") + '</button>'
						+ '</div>';
				}

				var isGameOn = (d.kernel_policy === "game_mode" || !!d.game_mode);
				var showGameChip = !d.effective_kernel_blocked && !!d.shunt_node && d.shunt_node !== "_direct" && d.shunt_node !== "_blackhole" && d.kernel_policy !== "port_exempt";
				var showNoFakeToggle = !d.effective_kernel_blocked && (kwState.fakedns_enabled || d.no_fakeip || isGameOn);
				var subChips = [];
				if (showGameChip) {
					subChips.push('<button type="button" class="pw-bare-btn kw-filter-chip' + (isGameOn ? ' is-on' : '') + '" style="font-size:11px;padding:1px 8px;" '
						+ 'title="' + _kwlT("Enable full 1:65535 TCP+UDP non-CN port acceleration for this console alongside its pinned Simple Shunt node") + '" '
						+ 'data-src="' + esc(d.source) + '" data-name="' + esc(d.name || "") + '" data-gm="' + (isGameOn ? '0' : '1') + '" onclick="kwToggleGameMode(this)">'
						+ (isGameOn ? '🚀 ' + _kwlT("Full-Port Accel") + ' ✓' : '🚀 ' + _kwlT("Full-Port Accel") + '') + '</button>');
				}
				if (showNoFakeToggle) {
					subChips.push('<button type="button" class="pw-bare-btn kw-filter-chip' + (d.no_fakeip ? ' is-on' : '') + '" style="font-size:11px;padding:1px 8px;" '
						+ 'title="' + _kwlT("Bypass FakeIP (198.18.x.x) for this device and return real DNS IPs directly — recommended for PS5 / Switch / Xbox consoles. Reconnect device Wi-Fi once after toggling.") + '" '
						+ 'data-src="' + esc(d.source) + '" data-name="' + esc(d.name || "") + '" data-nf="' + (d.no_fakeip ? '0' : '1') + '" onclick="kwToggleNoFakeIp(this)">'
						+ (d.no_fakeip ? '🛡 ' + _kwlT("FakeIP Disabled") + ' ✓' : '🛡 ' + _kwlT("Disable FakeIP") + '') + '</button>');
				}
				var noFakeBtn = subChips.length
					? ('<div style="margin-top:5px;display:flex;flex-wrap:wrap;align-items:center;gap:5px;">' + subChips.join("") + '</div>')
					: '';
				var delBtn = (!d.online && ((d.kernel_policy && d.kernel_policy !== "none") || d.no_fakeip || d.shunt_node))
					? (' <button type="button" class="btn cbi-button cbi-button-remove" style="margin:0 !important;padding:2px 8px;font-size:12px;" title="' + _kwlT("Remove") + '" data-src="' + esc(d.source) + '" onclick="kwRemoveOfflineDevice(this)">×</button>')
					: '';

				return '<tr class="tr cbi-section-table-row cbi-rowstyle-' + (idx % 2 + 1) + '">'
					+ '<td class="td cbi-value-field" data-title="' + _kwlT("Device / Hostname") + '" style="text-align:left;">'
					+ '<div style="display:flex;align-items:center;gap:7px;">'
					+ '<span style="display:inline-block;width:8px;height:8px;border-radius:50%;background:' + dotColor + ';flex-shrink:0;" title="' + esc(dotTitle) + '"></span>'
					+ '<b style="font-size:13px;">' + esc(titleTxt) + '</b>'
					+ '</div></td>'
					+ '<td class="td cbi-value-field" data-title="' + _kwlT("IP / MAC Identifier") + '" style="text-align:left;">'
					+ '<div style="display:flex;flex-direction:column;gap:2px;">' + idParts.join("") + '</div></td>'
					+ '<td class="td cbi-value-field" data-title="' + _kwlT("Effective Kernel → Shunt Path") + '" style="text-align:left;">'
					+ renderEffectivePathHtml(d) + '</td>'
					+ '<td class="td cbi-value-field" data-title="' + _kwlT("Unified Policy") + '" style="text-align:left;">'
					+ '<div style="display:flex;align-items:center;gap:6px;">'
					+ '<select class="cbi-input-select" style="width:100% !important;min-width:160px;max-width:215px;margin:0 !important;font-size:12.5px;" data-src="' + esc(d.source) + '" data-name="' + esc(d.name || "") + '" onchange="kwOnPolicyChange(this)">'
					+ buildPolicyOptionsHtml(curVal)
					+ '</select>' + delBtn + '</div>'
					+ portEditor + noFakeBtn
					+ '</td></tr>';
			}).join("");
		};

		window.kwToggleGameMode = function(btn) {
			if (!btn) return;
			var src = btn.getAttribute('data-src') || '';
			var name = btn.getAttribute('data-name') || '';
			var wantGm = btn.getAttribute('data-gm') || '0';
			if (!src) return;
			btn.disabled = true;
			var fd = new FormData();
			fd.append('action', 'toggle_gamemode');
			fd.append('source', src);
			fd.append('remarks', name);
			fd.append('game_mode', wantGm);
			fetch(SAVE_URL, { method: 'POST', body: fd })
				.then(function(r) { return r.json(); })
				.then(function(res) {
					btn.disabled = false;
					if (!res || !res.ok) {
						showToast((res && res.message) || '' + _kwlT("Error") + '', true);
						return;
					}
					syncUnsaved(res);
					showToast((res.hot ? '⚡ ' : '↻ ') + (res.summary || '' + _kwlT("Saved") + ''), false);
					window.kwLoadDevices(false);
				})
				.catch(function() {
					btn.disabled = false;
					showToast('' + _kwlT("Network Error") + '', true);
				});
		};

		window.kwToggleNoFakeIp = function(btn) {
			if (!btn) return;
			var src = btn.getAttribute('data-src') || '';
			var name = btn.getAttribute('data-name') || '';
			var wantNf = btn.getAttribute('data-nf') || '0';
			if (!src) return;
			btn.disabled = true;
			var fd = new FormData();
			fd.append('action', 'toggle_nofakeip');
			fd.append('source', src);
			fd.append('remarks', name);
			fd.append('no_fakeip', wantNf);
			fetch(SAVE_URL, { method: 'POST', body: fd })
				.then(function(r) { return r.json(); })
				.then(function(res) {
					btn.disabled = false;
					if (!res || !res.ok) {
						showToast((res && res.message) || '' + _kwlT("Error") + '', true);
						return;
					}
					syncUnsaved(res);
					showToast((res.hot ? '⚡ ' : '↻ ') + (res.summary || '' + _kwlT("Saved") + ''), false);
					window.kwLoadDevices(false);
				})
				.catch(function() {
					btn.disabled = false;
					showToast('' + _kwlT("Network Error") + '', true);
				});
		};

		window.kwSwitchAccessMode = function(newMode) {
			if (newMode !== "default" && newMode !== "whitelist") return;
			if (newMode === kwState.mode) return;
			var fd = new FormData();
			fd.append("mode", newMode);
			fetch(MODE_URL, { method: "POST", body: fd })
				.then(function(r) { return r.json(); })
				.then(function(res) {
					if (!res || !res.ok) {
						showToast((res && res.message) || "" + _kwlT("Error") + "", true);
						return;
					}
					syncUnsaved(res);
					showToast("⚡ " + (res.message || "" + _kwlT("Access mode updated") + ""), false);
					window.kwLoadDevices(false);
				});
		};

		function postDevicePolicy(source, name, policy, tcpPorts, udpPorts, cb, clearAll) {
			var fd = new FormData();
			fd.append("source", source);
			fd.append("remarks", name || "");
			fd.append("policy", policy);
			if (clearAll) fd.append("clear_all", "1");
			if (tcpPorts != null) fd.append("tcp_ports", tcpPorts);
			if (udpPorts != null) fd.append("udp_ports", udpPorts);
			fetch(SAVE_URL, { method: "POST", body: fd })
				.then(function(r) { return r.json(); })
				.then(function(res) {
					if (!res || !res.ok) {
						showToast((res && res.message) || "" + _kwlT("Error") + "", true);
						if (cb) cb(false);
						return;
					}
					syncUnsaved(res);
					showToast((res.hot ? "⚡ " : "↻ ") + (res.summary || "" + _kwlT("Saved") + ""), !res.hot && res.reloaded);
					window.kwLoadDevices(false);
					if (cb) cb(true);
				})
				.catch(function() {
					showToast("" + _kwlT("Network Error") + "", true);
					if (cb) cb(false);
				});
		}

		window.kwRebindDeviceToMac = function(btn) {
			if (!btn) return;
			var mac = btn.getAttribute("data-mac") || "";
			if (!mac) return;
			var name = btn.getAttribute("data-name") || "";
			var pol = btn.getAttribute("data-pol") || "default";
			var tp = (pol === "kernel_port_exempt") ? (btn.getAttribute("data-tp") || "80,443") : null;
			var up = (pol === "kernel_port_exempt") ? (btn.getAttribute("data-up") || "disable") : null;
			btn.disabled = true;
			postDevicePolicy(mac, name, pol, tp, up, function() {
				btn.disabled = false;
			});
		};

		window.kwOnPolicyChange = function(sel) {
			if (!sel) return;
			var src = sel.getAttribute("data-src") || "";
			var name = sel.getAttribute("data-name") || "";
			var pol = sel.value || "default";
			sel.disabled = true;
			postDevicePolicy(src, name, pol, (pol === "kernel_port_exempt" ? "80,443" : null), (pol === "kernel_port_exempt" ? "disable" : null), function() {
				sel.disabled = false;
			});
		};

		window.kwSavePortExempt = function(btn) {
			if (!btn) return;
			var box = btn.closest(".kw-port-box");
			if (!box) return;
			var tpInp = box.querySelector(".kw-tp-inp");
			var upInp = box.querySelector(".kw-up-inp");
			var tp = sanitizeNetStr(tpInp ? tpInp.value : "", true) || "disable";
			var up = sanitizeNetStr(upInp ? upInp.value : "", true) || "disable";
			if (tpInp && tp !== "disable") tpInp.value = tp;
			if (upInp && up !== "disable") upInp.value = up;
			btn.disabled = true;
			postDevicePolicy(btn.getAttribute("data-src") || "", btn.getAttribute("data-name") || "", "kernel_port_exempt", tp, up, function() {
				btn.disabled = false;
			});
		};

		window.kwRemoveOfflineDevice = function(btn) {
			if (!btn) return;
			var src = btn.getAttribute("data-src") || "";
			if (!src) return;
			btn.disabled = true;
			postDevicePolicy(src, "", "default", null, null, function() {
				btn.disabled = false;
			}, true);
		};

		window.kwAddCustomDevice = function(btn) {
			var srcInp = document.getElementById("kw_add_source");
			var rmkInp = document.getElementById("kw_add_remarks");
			var polSel = document.getElementById("kw_add_policy");
			var src = sanitizeNetStr(srcInp ? srcInp.value : "", false);
			if (srcInp && src) srcInp.value = src;
			if (!src) {
				if (srcInp) srcInp.focus();
				return;
			}
			var pol = polSel ? polSel.value : "kernel_bypass";
			if (btn) btn.disabled = true;
			postDevicePolicy(src, (rmkInp?.value || "").trim(), pol, (pol === "kernel_port_exempt" ? "80,443" : null), (pol === "kernel_port_exempt" ? "disable" : null), function(ok) {
				if (btn) btn.disabled = false;
				if (ok) {
					if (srcInp) srcInp.value = "";
					if (rmkInp) rmkInp.value = "";
				}
			});
		};


		function renderIfacePills() {
			var box = document.getElementById("kw_iface_pills");
			if (!box) return;
			var sel = Array.isArray(kwState.lan_ifaces) ? kwState.lan_ifaces : [];
			var avail = Array.isArray(kwState.avail_lan_ifaces) ? kwState.avail_lan_ifaces : [];
			var seen = {};
			var items = [];
			avail.forEach(function(it) {
				if (it && it.name && !seen[it.name]) {
					seen[it.name] = true;
					items.push({ name: it.name, label: it.label || it.name });
				}
			});
			sel.forEach(function(nm) {
				if (nm && !seen[nm]) {
					seen[nm] = true;
					items.push({ name: nm, label: nm });
				}
			});
			var isAll = sel.length === 0;
			var html = '<button type="button" class="pw-bare-btn kw-iface-pill' + (isAll ? ' is-on' : '') + '" onclick="kwToggleLanIface(\'\')">'
				+ (isAll ? '✓ ' : '') + '' + _kwlT("All LAN Interfaces (Default)") + '</button>';
			items.forEach(function(it) {
				var on = !isAll && sel.indexOf(it.name) !== -1;
				html += '<button type="button" class="pw-bare-btn kw-iface-pill' + (on ? ' is-on' : '') + '" data-ifname="' + esc(it.name) + '" onclick="kwToggleLanIface(this.getAttribute(\'data-ifname\'))">'
					+ (on ? '✓ ' : '') + esc(it.label) + '</button>';
			});
			box.innerHTML = html;
		}

		window.kwToggleLanIface = function(ifname) {
			var cur = Array.isArray(kwState.lan_ifaces) ? kwState.lan_ifaces.slice() : [];
			if (!ifname) {
				if (cur.length === 0) return;
				cur = [];
			} else {
				var idx = cur.indexOf(ifname);
				if (idx !== -1) {
					cur.splice(idx, 1);
				} else {
					cur.push(ifname);
				}
			}
			var fd = new FormData();
			fd.append("ifaces", cur.join(" "));
			fetch(IFACE_URL, { method: "POST", body: fd })
				.then(function(r) { return r.json(); })
				.then(function(res) {
					if (!res || !res.ok) {
						showToast((res && res.message) || "" + _kwlT("Failed to update LAN interface scope") + "", true);
						return;
					}
					kwState.lan_ifaces = Array.isArray(res.lan_ifaces) ? res.lan_ifaces : [];
					renderIfacePills();
					syncUnsaved(res);
					showToast("✓ " + (res.message || "" + _kwlT("Updated") + ""), false);
				})
				.catch(function() {
					showToast("" + _kwlT("Network Error") + "", true);
				});
		};

		window.kwLoadDevices = function(manualToast) {
			XHR.get(LIST_URL, { full: "1" }, function(x, data) {
				if (!x || x.status !== 200 || !data || !data.ok) {
					showToast("" + _kwlT("Failed to load LAN devices") + "", true);
					return;
				}
				kwState.mode = data.lan_access_mode || "default";
				kwState.lan_ifaces = Array.isArray(data.lan_ifaces) ? data.lan_ifaces : [];
				kwState.avail_lan_ifaces = Array.isArray(data.avail_lan_ifaces) ? data.avail_lan_ifaces : [];
				kwState.has_shunt_core = !!data.has_shunt_core;
				kwState.is_shunt_active = !!data.is_shunt_active;
				kwState.global_enabled = !!data.global_enabled;
				kwState.fakedns_enabled = !!data.fakedns_enabled;
				kwState.udp_core_disabled = !!data.udp_core_disabled;
				kwState.devices = Array.isArray(data.devices) ? data.devices : [];
				kwState.node_options = Array.isArray(data.node_options) ? data.node_options : [];
				syncModeCardsAndStats();
				renderIfacePills();
				window.kwRenderDeviceTable();
				if (manualToast) showToast("✓ " + _kwlT("LAN device list refreshed") + "", false);
			});
		};

		document.addEventListener("DOMContentLoaded", function() {
			window.kwLoadDevices(false);
		});
	})();
