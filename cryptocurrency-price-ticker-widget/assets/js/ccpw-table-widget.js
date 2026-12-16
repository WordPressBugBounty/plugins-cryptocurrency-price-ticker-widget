jQuery(document).ready(function ($) {
  var table_id = "";

  function ccpw_safe_url(url) {
    try {
      var parsed = new URL(url, window.location.origin);
      if (parsed.protocol !== "https:" && parsed.protocol !== "http:")
        return null;
      return parsed.href;
    } catch (e) {
      return null;
    }
  }
  function ccpw_text_span(cls, value) {
    return $("<span>").addClass(cls).text(value);
  }

  function ccpw_plain_string(value) {
    return typeof value === "string" ? value : "";
  }

  $.fn.ccpwDatatable = function () {
    var $ccpw_table = $(this);
    $ccpw_table.removeAttr("data-language");
    $ccpw_table.removeData("language");
    table_id = $ccpw_table.attr("id");

    var columns = [];
    var rtype = $ccpw_table.data("rtype");
    var coinList = $ccpw_table.data("coin-list");

    var fiatSymbol = $ccpw_table.data("currency-symbol");
    var fiatCurrencyRate = $ccpw_table.data("currency-rate");
    var pagination = $ccpw_table.data("pagination");
    var fiatCurrency = $ccpw_table.data("currency-type");
    var requiredCurrencies = $ccpw_table.data("required-currencies");
    var currencyLink = $ccpw_table.data("currency-slug");
    var dynamicLink = $ccpw_table.data("dynamic-link");
    var numberFormat = $ccpw_table.data("number-formating");
    var ccpwLanguage =
      window.ccpw_js_objects && ccpw_js_objects.language
        ? ccpw_js_objects.language
        : {};
    var ccpwPaginate = ccpwLanguage.paginate || {};
    $ccpw_table.find("thead th").each(function (index) {
      var thisTH = $(this);
      var index = thisTH.data("index");
      var classes = thisTH.data("classes");

      columns.push({
        data: index,
        name: index,
        render: function (data, type, row, meta) {
          if (meta.settings.json === undefined) {
            return data;
          }
          switch (index) {
            case "rank":
              return data;
              break;
            case "name":
              var $wrap = $("<div>").addClass(classes);
              var $logoSpan = $("<span>").addClass("ccpw_coin_logo");
              if (typeof row.logo === "string" && row.logo.trim() !== "") {
                // Parse the HTML string in an inert document — nothing in it can execute or load
                var $nodes = $($.parseHTML(row.logo));
                var $parsed = $nodes.filter("img").add($nodes.find("img")).first();
                var rawSrc = $parsed.attr("src") || "";
                var rawAlt = $parsed.attr("alt") || row.name;
                var safeSrc = ccpw_safe_url(rawSrc); // rejects javascript:, data:, etc.
                if (safeSrc) {
                  $("<img>")
                    .attr("src", safeSrc)
                    .attr("alt", rawAlt)
                    .attr("width", 32)
                    .appendTo($logoSpan);
                }
              }
              var $logo = $logoSpan;
              var $symbol = ccpw_text_span(
                "ccpw_coin_symbol",
                "(" + row.symbol + ")",
              );
              var $name = ccpw_text_span(
                "ccpw_coin_name ccpw-desktop",
                row.name,
              );

              if (typeof dynamicLink !== "undefined" && dynamicLink !== "") {
                var safeHref = ccpw_safe_url(
                  currencyLink + "/" + row.symbol + "/" + row.id,
                );
                if (safeHref) {
                  var $a = $("<a>")
                    .addClass("ccpw_links")
                    .attr("href", safeHref)
                    .attr("title", row.name)
                    .append($logo, $symbol, $("<br>"), $name);
                  $wrap.append($a);
                }
              } else {
                $wrap.append($logo, $symbol, $("<br>"), $name);
              }
              return $("<div>").append($wrap).html();
            case "price":
              if (typeof data !== "undefined" && data != null) {
                var formatedVal = ccpw_numeral_formating(data);
                return $("<div>")
                  .addClass(classes)
                  .attr("data-val", row.price)
                  .append(
                    $("<span>")
                      .addClass("ccpw-formatted-price")
                      .text(fiatSymbol + formatedVal),
                  )
                  .prop("outerHTML");
              } else {
                return $("<div>").addClass(classes).text("?").prop("outerHTML");
              }
              break;
            case "change_percentage_24h":
              if (typeof data !== "undefined" && data != null) {
                if (typeof Math.sign === "undefined") {
                  Math.sign = function (x) {
                    return x > 0 ? 1 : x < 0 ? -1 : x;
                  };
                }
                var isDown = Math.sign(data) === -1;
                var changesCls = isDown ? "down" : "up";
                var wrpCls = isDown ? "ccpw-down" : "ccpw-up";
                var $icon = $("<i>")
                  .addClass("dashicons dashicons-arrow-" + changesCls)
                  .attr("aria-hidden", "true");
                var $span = $("<span>")
                  .addClass("changes " + changesCls)
                  .append($icon)
                  .append(document.createTextNode(data + "%"));
                return $("<div>")
                  .addClass(classes + " " + wrpCls)
                  .append($span)
                  .prop("outerHTML");
              } else {
                return $("<div>").addClass(classes).text("?").prop("outerHTML");
              }
              break;
            case "market_cap":
              if (typeof data !== "undefined" && data != null) {
                var formatedVal = ccpw_numeral_formating(data);
                if (numberFormat) {
                  var formatedVal = numeral(data)
                    .format("(0.00 a)")
                    .toUpperCase();
                }
                return $("<div>")
                  .addClass(classes)
                  .attr("data-val", row.market_cap)
                  .append(
                    $("<span>")
                      .addClass("ccpw-formatted-market-cap")
                      .text(fiatSymbol + formatedVal),
                  )
                  .prop("outerHTML");
              } else {
                return $("<div>").addClass(classes).text("?").prop("outerHTML");
              }
              break;
            case "total_volume":
              if (
                typeof data !== "undefined" &&
                data != null &&
                data != "0.00"
              ) {
           
                var formatedVal = ccpw_numeral_formating(data);
                if (numberFormat) {
                  var formatedVal = numeral(data)
                    .format("(0.00 a)")
                    .toUpperCase();
                }
                return $("<div>")
                  .addClass(classes)
                  .attr("data-val", row.total_volume)
                  .append(
                    $("<span>")
                      .addClass("ccpw-formatted-total-volume")
                      .text(fiatSymbol + formatedVal),
                  )
                  .prop("outerHTML");
              } else {
                return $("<div>").addClass(classes).text("?").prop("outerHTML");
              }
              break;
            case "supply":
              if (
                typeof data !== "undefined" &&
                data != null &&
                row.supply != "N/A"
              ) {
                var formatedVal = ccpw_numeral_formating(data);
                if (numberFormat) {
                  var formatedVal = numeral(data)
                    .format("(0.00 a)")
                    .toUpperCase();
                }
                return $("<div>")
                  .addClass(classes)
                  .attr("data-val", row.supply)
                  .append(
                    $("<span>")
                      .addClass("ccpw-formatted-supply")
                      .text(formatedVal + " " + row.symbol),
                  )
                  .prop("outerHTML");
              } else {
                return $("<div>").addClass(classes).text("N/A").prop("outerHTML");
              }
              break;

            default:
              return data;
          }
        },
        createdCell: function (td, cellData, rowData, row, col) {
          $(td).attr("data-sort", cellData);
        },
      });
    });

    var tableNode = $ccpw_table.get(0);
    var dataAttrs = [];
    var attrIndex;
    for (attrIndex = 0; attrIndex < tableNode.attributes.length; attrIndex++) {
      if (tableNode.attributes[attrIndex].name.indexOf("data-") === 0) {
        dataAttrs.push(tableNode.attributes[attrIndex].name);
      }
    }
    for (attrIndex = 0; attrIndex < dataAttrs.length; attrIndex++) {
      tableNode.removeAttribute(dataAttrs[attrIndex]);
    }
    $ccpw_table.removeData();

    $ccpw_table.DataTable({
      deferRender: true,
      serverSide: true,
      ajax: {
        url: ccpw_js_objects.ajax_url,
        type: "POST",
        dataType: "JSON",
        data: function (d) {
          ((d.action = "ccpw_get_coins_list"),
            (d.nonce = ccpw_js_objects.wp_nonce),
            (d.currency = fiatCurrency),
            (d.currencyRate = fiatCurrencyRate),
            (d.requiredCurrencies = requiredCurrencies),
            (d.rtype = rtype),
            (d.coinslist = coinList));
          // etc
        },

        error: function (xhr, error, thrown) {
          alert("Something wrong with Server");
        },
      },
      ordering: false,
      searching: false,
      pageLength: pagination,
      columns: columns,
      responsive: true,
      lengthChange: false,
      pagingType: "simple",
      processing: true,
      dom: '<"top"iflp<"clear">>rt<"bottom"iflp<"clear">>',
      language: {
        processing: ccpw_plain_string(ccpwLanguage.processing),
        loadingRecords: ccpw_plain_string(ccpwLanguage.loadingRecords),
        zeroRecords: ccpw_plain_string(ccpwLanguage.zeroRecords),
        emptyTable: ccpw_plain_string(ccpwLanguage.emptyTable),
        paginate: {
          next: ccpw_plain_string(ccpwPaginate.next),
          previous: ccpw_plain_string(ccpwPaginate.previous),
        },
      },
      renderer: {
        header: "bootstrap",
      },
      initComplete: function (settings, json) {
        if (json.error == "nonce_failed") {
          $(this)
            .find(".dataTables_empty")
            .html(
              '<span style="color:red">Attention: Please exclude this page from your cache plugin, as it is currently causing a nonce failure.<br> For detailed instructions on how to implement the exclusion, kindly follow this link: <a href="https://cryptocurrencyplugins.com/docs/coins-marketcap/nonce-validation-failed" target="_balnk">Exclusion Guide..</a></span>',
            );
        }
      },
      drawCallback: function (settings) {
        $ccpw_table.tableHeadFixer({
          // fix table header
          head: true,
          // fix table footer
          foot: false,
          left: 2,
          right: false,
          "z-index": 1,
        });
      },
    });
  };

  var ccpwTableIds =
    window.ccpw_js_objects && $.isArray(ccpw_js_objects.table_ids)
      ? ccpw_js_objects.table_ids
      : [];

  $.each(ccpwTableIds, function (_, tableId) {
    if (typeof tableId !== "string" || !/^ccpw-datatable-\d+$/.test(tableId)) {
      return;
    }
    var allowedKeys =
      window.ccpw_js_objects &&
      ccpw_js_objects.table_keys &&
      $.isArray(ccpw_js_objects.table_keys[tableId])
        ? ccpw_js_objects.table_keys[tableId]
        : [];
    var matches = document.querySelectorAll('[id="' + tableId + '"]');
    $.each(matches, function (_, tableEl) {
      if (!tableEl || tableEl.tagName !== "TABLE") {
        return;
      }
      if (tableEl.hasAttribute("data-language")) {
        return;
      }
      var tableKey = tableEl.getAttribute("data-ccpw-key");
      if ($.inArray(tableKey, allowedKeys) === -1) {
        return;
      }
      tableEl.removeAttribute("data-ccpw-key");
      $.fn.dataTable.ext.errMode = "none";
      $(tableEl).ccpwDatatable();
    });
  });

  if (table_id) {
    new Tablesort(document.getElementById(table_id), {
      descending: true,
    });
  }

  function ccpw_numeral_formating(data) {
    if (data >= 25 || data <= -1) {
      var formatedVal = numeral(data).format("0,0.00");
    } else if (data >= 0.5 && data < 25) {
      var formatedVal = numeral(data).format("0,0.000");
    } else if (data >= 0.01 && data < 0.5) {
      var formatedVal = numeral(data).format("0,0.0000");
    } else if (data >= 0.0001 && data < 0.01) {
      var formatedVal = numeral(data).format("0,0.00000");
    } else {
      var formatedVal = numeral(data).format("0,0.00000000");
    }
    return formatedVal;
  }
});
