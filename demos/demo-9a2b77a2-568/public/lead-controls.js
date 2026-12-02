window.createLeadControls = function ({ selector, save, onError }) {
 const controls = [...document.querySelectorAll(selector)];
 const dialog = document.getElementById('custom-lead-dialog');
 const form = dialog.querySelector('form');
 const input = document.getElementById('custom-lead-days');
 const message = document.getElementById('custom-lead-error');
 const cancel = document.getElementById('custom-lead-cancel');
 const submit = document.getElementById('custom-lead-save');
 const names = { leaseLead: '正铺', advertisingLead: '多经广告位' };
 const defaults = { leaseLead: '5m', advertisingLead: '1m' };
 const keyOf = control => control.dataset.reminderSetting ?? control.dataset.setting;
 const daysOf = value => /^days:(\d+)$/.exec(value ?? '')?.[1];
 const valueFor = key => settings[key] ?? defaults[key];
 let settings = {}, editing = null, saving = false;

 function update(next) {
  settings = next ?? {};
  for (const control of controls) {
   const key = keyOf(control);
   const value = valueFor(key);
   const days = daysOf(value);
   control.querySelector('[data-chosen-days]')?.remove();
   if (days !== undefined) {
    const option = new Option(days === '0' ? '自定义 · 到期当天' : `自定义 · 提前 ${days} 天`, value);
    option.dataset.chosenDays = '';
    option.hidden = true;
    control.prepend(option);
   }
   control.value = value;
   if (!control.value) control.value = defaults[key];
   control.disabled = saving;
  }
 }

 async function persist(key, value) {
  saving = true;
  update(settings);
  cancel.disabled = submit.disabled = true;
  try {
   const saved = await save(key, value);
   update(saved);
   return true;
  } catch (error) {
   if (dialog.open) message.textContent = error.message;
   else onError(error.message);
   return false;
  } finally {
   saving = false;
   cancel.disabled = submit.disabled = false;
   update(settings);
  }
 }

 for (const control of controls) {
  control.addEventListener('change', () => {
   const key = keyOf(control);
   if (control.value !== 'custom') {
    void persist(key, control.value);
    return;
   }
   editing = key;
   update(settings);
   document.getElementById('custom-lead-caption').textContent = names[key];
   input.value = daysOf(valueFor(key)) ?? '';
   message.textContent = '';
   dialog.showModal();
   input.focus();
   input.select();
  });
 }

 cancel.onclick = () => dialog.close();
 dialog.addEventListener('cancel', event => { if (saving) event.preventDefault(); });
 form.onsubmit = async event => {
  event.preventDefault();
  if (!editing || saving || !input.reportValidity()) return;
  message.textContent = '';
  if (await persist(editing, `days:${input.valueAsNumber}`)) dialog.close();
 };
 return { update, close: () => dialog.close() };
};
