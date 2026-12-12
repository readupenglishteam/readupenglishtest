(()=>{
const admin=document.body.dataset.campus==='admin',game=document.body.dataset.campus==='gamevocab';
const t=(v,e)=>window.RULang?.current()==='en'?e:v;
const link=document.createElement('a');link.href='adventure.html'+(admin?'#manage':game||document.body.dataset.campus==='vocab'?'#words':'');link.dataset.ruI18nSkip='';
function label(){link.innerHTML='<i class="bi bi-trophy"></i> '+(admin?'ReadUp Adventure':game||document.body.dataset.campus==='vocab'?t('Luyện với câu ví dụ','Practise with examples'):t('Ngữ pháp & Từ vựng','Grammar & Vocabulary'))}
label();window.addEventListener('ru-language-change',label);
if(admin)document.querySelector('.cu-jumps')?.prepend(link);
else if(game||document.body.dataset.campus==='vocab'){
 link.className='adv-word-link';document.querySelector('main')?.prepend(link)
}else document.querySelector('.cu-rail [data-route="vocab.html"]')?.after(link)
})();
