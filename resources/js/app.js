import Alpine from 'alpinejs';
import booth from './booth';
import framePicker from './frame-picker';
import landing from './landing';

Alpine.data('booth', booth);
Alpine.data('framePicker', framePicker);
Alpine.data('landing', landing);

window.Alpine = Alpine;
Alpine.start();