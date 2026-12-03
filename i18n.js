/* Trip Checklist strings: English and European Portuguese.
   t(key, vars) fills {placeholders}; n(count, noun) gives "3 items" / "3 itens".
   Loaded as a classic script (window.I18N) and with require() in tests. */
(function (root) {
  'use strict';

  const NOUNS = {
    en: { item: ['item', 'items'], night: ['night', 'nights'], section: ['section', 'sections'], template: ['template', 'templates'], trip: ['trip', 'trips'], list: ['list', 'lists'], duplicate: ['duplicate', 'duplicates'] },
    pt: { item: ['item', 'itens'], night: ['noite', 'noites'], section: ['secção', 'secções'], template: ['modelo', 'modelos'], trip: ['viagem', 'viagens'], list: ['lista', 'listas'], duplicate: ['duplicado', 'duplicados'] },
  };

  const STR = {
    en: {
      // core
      months: 'Jan Feb Mar Apr May Jun Jul Aug Sep Oct Nov Dec',
      from_date: 'From {d}', until_date: 'Until {d}',
      new_trip_name: 'New trip', copy_suffix: '(copy)',
      text_coming_home: ' — packing to come home', text_all_packed: 'Everything is packed.', text_empty: '(empty list)', text_packing_list: 'packing list',
      e_not_data: 'The file does not contain Trip Checklist data.', e_nothing: 'No templates or trips found in this file.', e_empty: 'The file has no templates or trips.',
      e_items_missing: '{w}: items missing, skipped.', e_item_noname: '{w}: item {k} has no name, skipped.', e_bad_qty: '{w}: quantity “{q}” for {name} is not valid, cleared.',
      e_sections_missing: '{w}: sections missing.', e_section_bad: '{w}: section {k} is not valid, skipped.', e_tpl_noname: 'Template {k} has no name, skipped.', e_trip_noname: 'Trip {k} has no name, skipped.',
      w_template: 'Template “{name}”', w_trip: 'Trip “{name}”', w_section: 'section {k}', section_n: 'Section {k}',
      rule_unexpected: 'Unexpected “{c}”', rule_expected: 'Expected “{c}”', rule_incomplete: 'Incomplete rule', rule_unknown: 'Unknown word “{c}”',

      // nav & shell
      tab_trips: 'Trips', tab_templates: 'Templates', tab_archive: 'Archive', tab_settings: 'Settings', nav_label: 'Sections', all_tools: 'All tools',
      to_light: 'Switch to light mode', to_dark: 'Switch to dark mode', close: 'Close', undo: 'Undo', undone: 'Undone',
      cancel: 'Cancel', save: 'Save', ok: 'OK', restore: 'Restore', duplicate: 'Duplicate', delete: 'Delete',
      save_failed: 'Couldn’t save on this device (storage is full or blocked). Export a backup to be safe.',

      // trips list
      no_trips: 'No trips yet', no_trips_p: 'Start a trip from one or more packing templates, then tick things off as they go in the bag.',
      new_trip: 'New trip', current_trips: 'Current trips', quick_start: 'Quick start from a template',
      no_dates: 'No dates', going: 'Going', coming_home: 'Coming home', all_packed: 'All packed', x_of_y_packed: '{d} of {t} packed',
      privacy_footer: 'Your lists are stored only on this device.', back_up: 'Back up',

      // templates list
      packing_templates: 'Packing templates', no_templates: 'No templates', no_templates_p: 'Templates are reusable lists you start trips from.',
      tpl_hint: 'Quantities can scale with the trip: <code class="mono">n + 1</code> means nights plus one. See Settings for all the rules.',
      new_template: 'New template', new_template_name: 'New template', clothes: 'Clothes', new_section: 'New section',

      // archive
      past_trips: 'Past trips', nothing_archived: 'Nothing archived yet', nothing_archived_p: 'When a trip is over, archive it from its menu. You can duplicate an archived trip to reuse the same list.',

      // settings
      your_data: 'Your data', privacy_title: 'Everything stays on this device.',
      privacy_body: 'Trips and templates are saved in this browser only, with no account and no server. Clearing site data removes them, so export a backup now and then (and before switching phones).',
      export_backup: 'Export backup', export_sub: '{a}, {b} as a JSON file', export: 'Export',
      import_backup: 'Import backup', import_sub: 'Preview first, then replace or add to what’s here', import: 'Import',
      starters: 'Starter templates', starters_sub: 'Bring back built-in templates you deleted',
      delete_all: 'Delete everything', delete_all_sub: 'Removes all trips and templates from this device',
      appearance: 'Appearance', theme: 'Theme', theme_sub: 'System follows your device setting', th_system: 'System', th_light: 'Light', th_dark: 'Dark',
      language: 'Language', language_sub: 'Auto follows your browser language', lang_auto: 'Auto',
      qty_rules: 'Quantity rules', qty_rules_p: 'Give a template item a number or a rule. Rules use <code>n</code> for nights and <code>d</code> for days (nights + 1), and always round up.',
      r_always2: 'Always 2', r_n1: 'One per night, plus a spare', r_n2: 'One for every two nights', r_d: 'One per day', r_max: 'At least 2, more on long trips', r_min: 'One per night, at most 7',
      qty_type_hint: 'When adding an item you can type <code>Socks x3</code> or <code>Underwear x n+1</code>.',
      footer_offline: 'works offline', source: 'Source', more_tools: 'More tools',

      // trip view
      archived_banner: 'This trip is archived.', add_dates: 'Add dates',
      of_items_packed: 'of {items} packed', of_items_home: 'of {items} packed to come home', packing_pass: 'Packing pass',
      needs_nights: 'Some quantities depend on the number of nights.', add_dates_nights: 'Add dates or nights',
      home_note: 'Packing to come home: ticks start fresh, the list stays the same.', home_note_scoped: ' Only what you packed on the way out is listed.',
      home_done: 'Nothing left behind. Have a good trip home!', save_to_tpl: 'Save changes to template', archive_trip: 'Archive trip',
      out_done: 'All packed. When it’s time to leave, switch to <b>Coming home</b>.',
      move_section: 'Move section {name} (drag, or use arrow keys)', section_name: 'Section name', delete_section: 'Delete section {name}',
      all_n_packed: 'All {n} packed ✓',
      hidden_back_shown: '{items} you didn’t pack on the way out: shown, not counted.', hidden_back_hidden: '{items} you didn’t pack on the way out: hidden.',
      hide_them: 'Hide them', show_them: 'Show them', add_section: 'Add section', list_empty: 'This list is empty.', add_sections: 'Add sections',
      done_editing: 'Done editing', show_packed: 'Show packed', hide_packed: 'Hide packed', show_packed_short: 'Show packed', hide_packed_short: 'Hide packed', edit: 'Edit', share: 'Share',
      qty_unknown_title: 'Add nights to work this out', qty_needed: '{n} needed', added_for_trip: 'Added just for this trip', tag_trip: 'trip',
      needs_nights_short: 'Needs nights', move_item: 'Move {name} (drag, use arrow keys, or press for options)', item_name: 'Item name',
      qty_for: 'Quantity or rule for {name}', delete_x: 'Delete {name}', add_to: 'Add to {name} (e.g. Socks x3)', new_item_in: 'New item in {name}', add: 'Add', add_item: 'Add item',

      // voice
      voice_add: 'Add items by voice', voice_stop: 'Stop listening',
      voice_listening: 'Listening… e.g. “socks, toothbrush and charger”',
      voice_added: 'Added {items}', voice_skipped: ' ({n} already on the list)', voice_already: 'That’s already on the list',
      voice_nothing: 'Couldn’t make out any items in “{text}”', voice_blocked: 'Microphone access is blocked. Allow it in your browser settings.',
      voice_no_speech: 'Didn’t catch that. Tap the microphone and try again.', voice_network: 'Voice input needs an internet connection here. You can still type.',
      voice_no_mic: 'No microphone found.', voice_failed: 'Voice input isn’t working right now.',
      voice_privacy: ' Voice input uses your browser’s speech service, which may send the audio to Google or Apple to turn it into text.',
      voice_hint: 'Tap the microphone next to “Add item” and say several things at once: <code>three pairs of socks, toothbrush and charger</code>.',

      // template editor
      icon: 'Icon', icon_label: 'Template icon (an emoji)', template_name: 'Template name',
      tpl_edit_hint: 'Changes save as you go. Quantities: a number, or a rule like <code class="mono">n + 1</code> (nights + 1).',
      start_a_trip: 'Start a trip',

      // titles
      template_title: '{name} template', back_to_trips: 'Back to trips', back_to_archive: 'Back to archive', back_to_templates: 'Back to templates',
      trip_options: 'Trip options', template_options: 'Template options',

      // toasts
      deleted_x: 'Deleted “{name}”', deleted_section: 'Deleted section “{name}”', deleted_section_items: 'Deleted section “{name}” ({items})',
      restored_current: 'Restored to current trips', home_all_packed: 'Everything packed to come home', all_packed_bang: 'All packed!',
      bad_qty_toast: '“{q}” isn’t a valid quantity. Try 2, n + 1 or n / 2.', not_valid_rule: 'Not a valid rule',

      // dates
      date_from: 'From', date_to: 'To', nights: 'Nights', auto: 'auto', end_before_start: 'The end date is before the start date.',
      qty_use: 'Quantities use {nights}.', qty_scale: 'Quantities scale to {nights}.', qty_add_dates: 'Add dates or nights to scale quantities like “n + 1”.',

      // new trip
      trip_name: 'Trip name', trip_name_ph: 'e.g. Algarve with friends', pack_from: 'Pack from templates',
      no_templates_yet: 'No templates yet. The trip will start empty.', start_packing: 'Start packing',
      merge_sum: '{items} in {sections}', merge_dups: ' ({dups} merged)', pick_templates: 'Pick one or more templates, or start with an empty list.',
      trip_details: 'Trip details',

      // trip menu
      m_details: 'Name, dates and nights', m_add_tpl: 'Add items from a template', m_add_tpl_sub: 'Merged in without duplicates',
      m_reset: 'Reset ticks', m_reset_going: 'Untick {items} for going', m_reset_home: 'Untick {items} for coming home', m_nothing_ticked: 'Nothing ticked yet',
      m_save_back_sub: 'So the next trip starts with this list', m_share: 'Share as text', m_restore: 'Restore to current trips',
      m_archive_sub: 'Keep it under Archive', m_duplicate: 'Duplicate trip', m_duplicate_sub: 'Same list, nothing ticked', m_delete: 'Delete trip',
      unticked: 'Unticked {items}', archived_x: 'Archived “{name}”', duplicated_dates: 'Duplicated. Set the new dates.',

      // add template
      add_from_tpl: 'Add from a template', add_from_tpl_p: 'Items already on this trip are skipped.', add_items: 'Add items',
      added_from: 'Added {items} from {name}', all_already: 'Everything from {name} was already on the list',

      // template menu
      t_start: 'Start a trip with this template', t_dup: 'Duplicate template', t_delete: 'Delete template', t_delete_sub: 'Trips made from it are not affected',
      duplicated_tpl: 'Duplicated template', deleted_tpl: 'Deleted template “{name}”',

      // item sheet
      name: 'Name', quantity: 'Quantity', qty_ph: 'e.g. 2 or n + 1', section: 'Section', move_up: 'Move up', move_down: 'Move down', delete_item: 'Delete item',
      qty_err_try: '. Try 2, n + 1, n / 2 or max(2, n / 3).', qty_empty: 'Leave empty for just one. Rules use n for nights.',
      qty_add_nights: 'Add nights to the trip to work this out.', qty_examples: 'With 3 nights: {a}, with 7 nights: {b}.', qty_with: 'With {nights}: {q}.',

      // share
      share_list: 'Share list', whole_list: 'Whole list', whole_list_sub: 'With ticks, {d} of {t} packed', left_to_pack: 'Only what’s left to pack',
      share_hint: 'Sends plain text, for example to a travel partner. Uses your phone’s share menu where available, otherwise copies it.',
      copied: 'List copied. Paste it anywhere.', copy_list: 'Copy the list', select_copy: 'Select all and copy.',

      // save back
      sb_intro: 'Update a template with this trip’s list (names, quantities, order, deletions), so the next trip starts better. Ticks are not saved.',
      sb_update: 'Update this template', sb_new: 'New template', sb_new_sub: 'Save the whole list as a new template',
      sb_include: 'Include {items} added just for this trip', sb_nochange: 'No changes: the template already matches this trip.',
      sb_in: 'in {name}', sb_from: 'from {name}', sb_section: 'Section {name}', sb_qty: 'qty', sb_order: 'New order', sb_changes: 'Changes',
      saved_as_tpl: 'Saved as template “{name}”', updated_tpl: 'Updated template “{name}”',

      // backup
      backup_downloaded: 'Backup downloaded', too_big: 'That file is too big to be a Trip Checklist backup.', not_json: 'This is not a valid JSON file.',
      cant_read: 'Couldn’t read that file.', cant_import: 'Can’t import this file', exported_at: ' · exported {d}',
      st_templates: 'templates', st_trips: 'current trips', st_archived: 'archived', fixed_reading: 'Fixed while reading:', and_more: 'and {n} more',
      imp_merge: 'Add to my data', imp_merge_sub: 'Keep what’s here and add what’s new', imp_replace: 'Replace everything',
      imp_replace_sub: 'Your current {a} and {b} are swapped for the backup', imported_replaced: 'Backup imported (replaced)',
      imported_n: 'Imported {lists}', imported_skipped: ' ({n} already here)',
      starters_all_here: 'All six starter templates are already here', restored_x: 'Restored {names}',
      wipe_title: 'Delete everything?', wipe_body: 'This removes all {a} and {b} from this device and puts back the starter templates. You can undo for a few seconds, or export a backup first.',
      wipe_go: 'Delete all', wiped: 'Everything deleted',
    },

    pt: {
      months: 'jan fev mar abr mai jun jul ago set out nov dez',
      from_date: 'A partir de {d}', until_date: 'Até {d}',
      new_trip_name: 'Nova viagem', copy_suffix: '(cópia)',
      text_coming_home: ' — mala para o regresso', text_all_packed: 'Está tudo na mala.', text_empty: '(lista vazia)', text_packing_list: 'lista para a mala',
      e_not_data: 'O ficheiro não tem dados do Trip Checklist.', e_nothing: 'Não há modelos nem viagens neste ficheiro.', e_empty: 'O ficheiro não tem modelos nem viagens.',
      e_items_missing: '{w}: faltam os itens, ignorado.', e_item_noname: '{w}: o item {k} não tem nome, ignorado.', e_bad_qty: '{w}: a quantidade “{q}” de {name} não é válida, foi apagada.',
      e_sections_missing: '{w}: faltam as secções.', e_section_bad: '{w}: a secção {k} não é válida, ignorada.', e_tpl_noname: 'O modelo {k} não tem nome, ignorado.', e_trip_noname: 'A viagem {k} não tem nome, ignorada.',
      w_template: 'Modelo “{name}”', w_trip: 'Viagem “{name}”', w_section: 'secção {k}', section_n: 'Secção {k}',
      rule_unexpected: '“{c}” inesperado', rule_expected: 'Falta “{c}”', rule_incomplete: 'Regra incompleta', rule_unknown: 'Palavra desconhecida “{c}”',

      tab_trips: 'Viagens', tab_templates: 'Modelos', tab_archive: 'Arquivo', tab_settings: 'Definições', nav_label: 'Secções', all_tools: 'Todas as ferramentas',
      to_light: 'Mudar para modo claro', to_dark: 'Mudar para modo escuro', close: 'Fechar', undo: 'Anular', undone: 'Anulado',
      cancel: 'Cancelar', save: 'Guardar', ok: 'OK', restore: 'Repor', duplicate: 'Duplicar', delete: 'Apagar',
      save_failed: 'Não foi possível guardar neste dispositivo (armazenamento cheio ou bloqueado). Exporta uma cópia de segurança por precaução.',

      no_trips: 'Ainda não há viagens', no_trips_p: 'Começa uma viagem a partir de um ou mais modelos e vai marcando o que já está na mala.',
      new_trip: 'Nova viagem', current_trips: 'Viagens atuais', quick_start: 'Começar a partir de um modelo',
      no_dates: 'Sem datas', going: 'Ida', coming_home: 'Regresso', all_packed: 'Tudo na mala', x_of_y_packed: '{d} de {t} na mala',
      privacy_footer: 'As tuas listas ficam guardadas só neste dispositivo.', back_up: 'Fazer cópia',

      packing_templates: 'Modelos de mala', no_templates: 'Não há modelos', no_templates_p: 'Os modelos são listas reutilizáveis a partir das quais começas viagens.',
      tpl_hint: 'As quantidades podem acompanhar a viagem: <code class="mono">n + 1</code> quer dizer noites mais uma. Vê todas as regras nas Definições.',
      new_template: 'Novo modelo', new_template_name: 'Novo modelo', clothes: 'Roupa', new_section: 'Nova secção',

      past_trips: 'Viagens passadas', nothing_archived: 'Ainda não há nada arquivado', nothing_archived_p: 'Quando uma viagem terminar, arquiva-a no respetivo menu. Podes duplicar uma viagem arquivada para reutilizar a mesma lista.',

      your_data: 'Os teus dados', privacy_title: 'Fica tudo neste dispositivo.',
      privacy_body: 'As viagens e os modelos ficam guardados só neste navegador, sem conta nem servidor. Se apagares os dados do site, desaparecem, por isso exporta uma cópia de segurança de vez em quando (e antes de mudares de telemóvel).',
      export_backup: 'Exportar cópia de segurança', export_sub: '{a} e {b} num ficheiro JSON', export: 'Exportar',
      import_backup: 'Importar cópia de segurança', import_sub: 'Vês primeiro o conteúdo e depois substituis ou acrescentas', import: 'Importar',
      starters: 'Modelos iniciais', starters_sub: 'Repõe os modelos incluídos que apagaste',
      delete_all: 'Apagar tudo', delete_all_sub: 'Remove todas as viagens e modelos deste dispositivo',
      appearance: 'Aspeto', theme: 'Tema', theme_sub: 'Sistema segue a definição do dispositivo', th_system: 'Sistema', th_light: 'Claro', th_dark: 'Escuro',
      language: 'Idioma', language_sub: 'Automático segue o idioma do navegador', lang_auto: 'Automático',
      qty_rules: 'Regras de quantidade', qty_rules_p: 'Dá a cada item de um modelo um número ou uma regra. As regras usam <code>n</code> para as noites e <code>d</code> para os dias (noites + 1), e arredondam sempre para cima.',
      r_always2: 'Sempre 2', r_n1: 'Um por noite, mais um de reserva', r_n2: 'Um por cada duas noites', r_d: 'Um por dia', r_max: 'Pelo menos 2, mais em viagens longas', r_min: 'Um por noite, no máximo 7',
      qty_type_hint: 'Ao acrescentar um item podes escrever <code>Meias x3</code> ou <code>Cuecas x n+1</code>.',
      footer_offline: 'funciona offline', source: 'Código', more_tools: 'Mais ferramentas',

      archived_banner: 'Esta viagem está arquivada.', add_dates: 'Acrescentar datas',
      of_items_packed: 'de {items} na mala', of_items_home: 'de {items} na mala para o regresso', packing_pass: 'Fase da mala',
      needs_nights: 'Algumas quantidades dependem do número de noites.', add_dates_nights: 'Acrescentar datas ou noites',
      home_note: 'Mala para o regresso: as marcações começam do zero, a lista mantém-se.', home_note_scoped: ' Só aparece o que levaste na ida.',
      home_done: 'Não fica nada para trás. Boa viagem de regresso!', save_to_tpl: 'Guardar alterações no modelo', archive_trip: 'Arquivar viagem',
      out_done: 'Está tudo na mala. Quando for hora de voltar, muda para <b>Regresso</b>.',
      move_section: 'Mover a secção {name} (arrasta ou usa as setas)', section_name: 'Nome da secção', delete_section: 'Apagar a secção {name}',
      all_n_packed: 'Todos os {n} na mala ✓',
      hidden_back_shown: '{items} que não levaste na ida: visíveis, sem contar.', hidden_back_hidden: '{items} que não levaste na ida: ocultos.',
      hide_them: 'Ocultar', show_them: 'Mostrar', add_section: 'Acrescentar secção', list_empty: 'Esta lista está vazia.', add_sections: 'Acrescentar secções',
      done_editing: 'Concluir edição', show_packed: 'Mostrar marcados', hide_packed: 'Ocultar marcados', show_packed_short: 'Mostrar', hide_packed_short: 'Ocultar', edit: 'Editar', share: 'Partilhar',
      qty_unknown_title: 'Indica as noites para calcular', qty_needed: 'são precisos {n}', added_for_trip: 'Acrescentado só para esta viagem', tag_trip: 'viagem',
      needs_nights_short: 'Precisa das noites', move_item: 'Mover {name} (arrasta, usa as setas ou carrega para ver opções)', item_name: 'Nome do item',
      qty_for: 'Quantidade ou regra de {name}', delete_x: 'Apagar {name}', add_to: 'Acrescentar a {name} (ex.: Meias x3)', new_item_in: 'Novo item em {name}', add: 'Acrescentar', add_item: 'Acrescentar item',

      voice_add: 'Acrescentar itens por voz', voice_stop: 'Parar de ouvir',
      voice_listening: 'A ouvir… ex.: “meias, escova de dentes e carregador”',
      voice_added: 'Acrescentado: {items}', voice_skipped: ' ({n} já na lista)', voice_already: 'Isso já está na lista',
      voice_nothing: 'Não percebi nenhum item em “{text}”', voice_blocked: 'O acesso ao microfone está bloqueado. Permite-o nas definições do navegador.',
      voice_no_speech: 'Não percebi. Toca no microfone e tenta outra vez.', voice_network: 'A entrada por voz precisa de ligação à internet aqui. Podes sempre escrever.',
      voice_no_mic: 'Não foi encontrado nenhum microfone.', voice_failed: 'A entrada por voz não está a funcionar neste momento.',
      voice_privacy: ' A entrada por voz usa o serviço de voz do navegador, que pode enviar o áudio à Google ou à Apple para o transformar em texto.',
      voice_hint: 'Toca no microfone ao lado de “Acrescentar item” e diz várias coisas de uma vez: <code>três pares de meias, escova de dentes e carregador</code>.',

      icon: 'Ícone', icon_label: 'Ícone do modelo (um emoji)', template_name: 'Nome do modelo',
      tpl_edit_hint: 'As alterações ficam guardadas automaticamente. Quantidades: um número ou uma regra como <code class="mono">n + 1</code> (noites + 1).',
      start_a_trip: 'Começar viagem',

      template_title: 'Modelo {name}', back_to_trips: 'Voltar às viagens', back_to_archive: 'Voltar ao arquivo', back_to_templates: 'Voltar aos modelos',
      trip_options: 'Opções da viagem', template_options: 'Opções do modelo',

      deleted_x: '“{name}” apagado', deleted_section: 'Secção “{name}” apagada', deleted_section_items: 'Secção “{name}” apagada ({items})',
      restored_current: 'Reposta nas viagens atuais', home_all_packed: 'Está tudo na mala para o regresso', all_packed_bang: 'Está tudo na mala!',
      bad_qty_toast: '“{q}” não é uma quantidade válida. Experimenta 2, n + 1 ou n / 2.', not_valid_rule: 'Regra inválida',

      date_from: 'De', date_to: 'Até', nights: 'Noites', auto: 'auto', end_before_start: 'A data de fim é anterior à de início.',
      qty_use: 'As quantidades usam {nights}.', qty_scale: 'As quantidades ajustam-se a {nights}.', qty_add_dates: 'Indica datas ou noites para ajustar quantidades como “n + 1”.',

      trip_name: 'Nome da viagem', trip_name_ph: 'ex.: Algarve com amigos', pack_from: 'Fazer a mala a partir de modelos',
      no_templates_yet: 'Ainda não há modelos. A viagem começa vazia.', start_packing: 'Fazer a mala',
      merge_sum: '{items} em {sections}', merge_dups: ' ({dups} juntos)', pick_templates: 'Escolhe um ou mais modelos, ou começa com uma lista vazia.',
      trip_details: 'Detalhes da viagem',

      m_details: 'Nome, datas e noites', m_add_tpl: 'Acrescentar itens de um modelo', m_add_tpl_sub: 'Junta sem duplicados',
      m_reset: 'Limpar marcações', m_reset_going: 'Desmarcar {items} da ida', m_reset_home: 'Desmarcar {items} do regresso', m_nothing_ticked: 'Ainda nada marcado',
      m_save_back_sub: 'Para a próxima viagem começar com esta lista', m_share: 'Partilhar como texto', m_restore: 'Repor nas viagens atuais',
      m_archive_sub: 'Fica guardada no Arquivo', m_duplicate: 'Duplicar viagem', m_duplicate_sub: 'A mesma lista, sem marcações', m_delete: 'Apagar viagem',
      unticked: '{items} desmarcados', archived_x: '“{name}” arquivada', duplicated_dates: 'Duplicada. Indica as novas datas.',

      add_from_tpl: 'Acrescentar de um modelo', add_from_tpl_p: 'Os itens que já estão nesta viagem são ignorados.', add_items: 'Acrescentar itens',
      added_from: '{items} acrescentados de {name}', all_already: 'Tudo o que está em {name} já estava na lista',

      t_start: 'Começar uma viagem com este modelo', t_dup: 'Duplicar modelo', t_delete: 'Apagar modelo', t_delete_sub: 'As viagens criadas a partir dele não mudam',
      duplicated_tpl: 'Modelo duplicado', deleted_tpl: 'Modelo “{name}” apagado',

      name: 'Nome', quantity: 'Quantidade', qty_ph: 'ex.: 2 ou n + 1', section: 'Secção', move_up: 'Subir', move_down: 'Descer', delete_item: 'Apagar item',
      qty_err_try: '. Experimenta 2, n + 1, n / 2 ou max(2, n / 3).', qty_empty: 'Deixa vazio para só um. As regras usam n para as noites.',
      qty_add_nights: 'Indica as noites da viagem para calcular.', qty_examples: 'Com 3 noites: {a}, com 7 noites: {b}.', qty_with: 'Com {nights}: {q}.',

      share_list: 'Partilhar lista', whole_list: 'Lista completa', whole_list_sub: 'Com marcações, {d} de {t} na mala', left_to_pack: 'Só o que falta pôr na mala',
      share_hint: 'Envia texto simples, por exemplo a quem viaja contigo. Usa o menu de partilha do telemóvel quando existe; caso contrário, copia o texto.',
      copied: 'Lista copiada. Cola onde quiseres.', copy_list: 'Copiar a lista', select_copy: 'Seleciona tudo e copia.',

      sb_intro: 'Atualiza um modelo com a lista desta viagem (nomes, quantidades, ordem, remoções), para a próxima viagem começar melhor. As marcações não são guardadas.',
      sb_update: 'Atualizar este modelo', sb_new: 'Novo modelo', sb_new_sub: 'Guardar a lista toda como um modelo novo',
      sb_include: 'Incluir {items} acrescentados só para esta viagem', sb_nochange: 'Sem alterações: o modelo já corresponde a esta viagem.',
      sb_in: 'em {name}', sb_from: 'de {name}', sb_section: 'Secção {name}', sb_qty: 'qtd.', sb_order: 'Nova ordem', sb_changes: 'Alterações',
      saved_as_tpl: 'Guardado como modelo “{name}”', updated_tpl: 'Modelo “{name}” atualizado',

      backup_downloaded: 'Cópia de segurança descarregada', too_big: 'Este ficheiro é demasiado grande para ser uma cópia do Trip Checklist.', not_json: 'Este ficheiro não é JSON válido.',
      cant_read: 'Não foi possível ler o ficheiro.', cant_import: 'Não é possível importar este ficheiro', exported_at: ' · exportado a {d}',
      st_templates: 'modelos', st_trips: 'viagens atuais', st_archived: 'arquivadas', fixed_reading: 'Corrigido durante a leitura:', and_more: 'e mais {n}',
      imp_merge: 'Acrescentar aos meus dados', imp_merge_sub: 'Mantém o que tens e acrescenta o que é novo', imp_replace: 'Substituir tudo',
      imp_replace_sub: 'Os teus {a} e {b} atuais são trocados pela cópia', imported_replaced: 'Cópia importada (substituída)',
      imported_n: '{lists} importadas', imported_skipped: ' ({n} já existiam)',
      starters_all_here: 'Os seis modelos iniciais já cá estão', restored_x: 'Repostos: {names}',
      wipe_title: 'Apagar tudo?', wipe_body: 'Isto remove {a} e {b} deste dispositivo e repõe os modelos iniciais. Podes anular durante alguns segundos, ou exportar primeiro uma cópia de segurança.',
      wipe_go: 'Apagar tudo', wiped: 'Tudo apagado',
    },
  };

  let lang = 'en';
  function setLang(l) { lang = STR[l] ? l : 'en'; }
  function getLang() { return lang; }
  function t(key, vars) {
    let s = STR[lang][key];
    if (s == null) s = STR.en[key];
    if (s == null) return key;
    if (vars) s = s.replace(/\{(\w+)\}/g, (m, k) => (vars[k] != null ? vars[k] : m));
    return s;
  }
  function n(count, noun) {
    const forms = (NOUNS[lang] || NOUNS.en)[noun] || NOUNS.en[noun] || [noun, noun + 's'];
    return count + ' ' + (count === 1 ? forms[0] : forms[1]);
  }
  /** 'pt' for any Portuguese browser language, else 'en'. */
  function detect(langs) {
    const list = (langs && langs.length ? langs : ['en']).map(x => String(x).toLowerCase());
    for (const l of list) { if (l.startsWith('pt')) return 'pt'; if (l.startsWith('en')) return 'en'; }
    return 'en';
  }

  const api = { STR, setLang, getLang, t, n, detect, LANGS: ['en', 'pt'] };
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
  else root.I18N = api;
})(typeof globalThis !== 'undefined' ? globalThis : this);
