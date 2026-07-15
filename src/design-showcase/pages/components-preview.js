import { COMPONENT_CATEGORIES, PREVIEW_SIZES, PREVIEW_THEMES } from '../design-tokens.js';
import { createSegmentedControl } from '../showcase-controls.js';
import { GROUP_NAV } from './learning-design-system.js';
const freezeSamples = (values) => Object.freeze(values.map((sample) => Object.freeze(sample)));
export const componentsByCategory = Object.freeze({
  actions: freezeSamples([{ title:'Primary action',kind:'button'},{title:'Secondary action',kind:'button-secondary'},{title:'Quiet action',kind:'button-quiet'},{title:'Icon + label',kind:'icon'}]),
  inputs: freezeSamples([{title:'Text field',kind:'text'},{title:'Select field',kind:'select'},{title:'Search field',kind:'search'},{title:'Checkbox',kind:'checkbox'}]),
  feedback: freezeSamples([{title:'Notice',kind:'notice'},{title:'Status tag',kind:'status'},{title:'Progress',kind:'progress'},{title:'Empty hint',kind:'empty'}]),
  navigation: freezeSamples([{title:'Breadcrumb',kind:'breadcrumb'},{title:'Pagination',kind:'pagination'},{title:'Section switcher',kind:'switcher'},{title:'Back link',kind:'back'}]),
});
export const initialState = Object.freeze({ activeCategory: 'actions', activeTheme: 'paper', activeSize: 'comfortable' });
export const page = Object.freeze({ routeId: 'components-preview', eyebrow: 'DESIGN SYSTEM / COMPONENTS', title: 'Components Preview', summary: 'Compare useful interface patterns without turning the showcase into a component factory.', cover: '/assets/learning-placeholders/components-preview-board.svg', groupNav: GROUP_NAV, initialState });
export function reducer(state, action) {
  if (action.type === 'select-category' && COMPONENT_CATEGORIES.includes(action.value)) return { ...state, activeCategory: action.value };
  if (action.type === 'select-theme' && PREVIEW_THEMES.includes(action.value)) return { ...state, activeTheme: action.value };
  if (action.type === 'select-size' && PREVIEW_SIZES.includes(action.value)) return { ...state, activeSize: action.value };
  return state;
}
function sample(documentRef, item) {
  const article=documentRef.createElement('article'); article.dataset.previewComponent=item.kind; article.className=`component-sample component-sample--${item.kind}`;
  const label=documentRef.createElement('p'); label.textContent=item.title; article.append(label);
  if(item.kind.startsWith('button')||item.kind==='icon'){const button=documentRef.createElement('button');button.type='button';button.textContent=item.kind==='icon'?'✦ Save note':'Continue';article.append(button);}
  else if(item.kind==='text'||item.kind==='search'){const input=documentRef.createElement('input');input.type=item.kind==='search'?'search':'text';input.placeholder=item.title;input.setAttribute('aria-label',item.title);article.append(input);}
  else if(item.kind==='select'){const select=documentRef.createElement('select');select.setAttribute('aria-label',item.title);['Practice','Review'].forEach((text)=>{const option=documentRef.createElement('option');option.textContent=text;select.append(option);});article.append(select);}
  else if(item.kind==='checkbox'){const input=documentRef.createElement('input');input.type='checkbox';input.id='preview-checkbox';const check=documentRef.createElement('label');check.htmlFor=input.id;check.textContent='Include reflection';article.append(input,check);}
  else if(item.kind==='progress'){const progress=documentRef.createElement('progress');progress.max=100;progress.value=64;article.append(progress);}
  else if(item.kind==='breadcrumb'||item.kind==='back'){const anchor=documentRef.createElement('a');anchor.href='/design-system/';anchor.textContent=item.kind==='back'?'← Back to overview':'Overview / Components';article.append(anchor);}
  else {const state=documentRef.createElement('div');state.className='component-sample__state';state.textContent=item.kind==='notice'?'Saved for review':item.kind==='status'?'Ready':item.kind==='empty'?'No notes yet':'1  2  3';article.append(state);}
  return article;
}
export function renderContent(root,{documentRef,state,announce}) {
  root.className='showcase-content components-preview'; const workspace=documentRef.createElement('div');workspace.className='components-preview__workspace';
  const controls=documentRef.createElement('div');controls.className='components-preview__controls';
  controls.append(createSegmentedControl(documentRef,{name:'category',label:'Category',values:COMPONENT_CATEGORIES,activeValue:state.activeCategory}),createSegmentedControl(documentRef,{name:'theme',label:'Theme',values:PREVIEW_THEMES,activeValue:state.activeTheme}),createSegmentedControl(documentRef,{name:'size',label:'Size',values:PREVIEW_SIZES,activeValue:state.activeSize}));
  const stage=documentRef.createElement('section');stage.className='component-stage';stage.dataset.componentStage='';stage.dataset.previewCategory=state.activeCategory;stage.dataset.previewTheme=state.activeTheme;stage.dataset.previewSize=state.activeSize;
  componentsByCategory[state.activeCategory].forEach((item)=>stage.append(sample(documentRef,item))); workspace.append(controls,stage);root.append(workspace);
  announce(`${state.activeCategory[0].toUpperCase()}${state.activeCategory.slice(1)}, ${state.activeTheme} theme, ${state.activeSize} size`); return()=>{};
}
