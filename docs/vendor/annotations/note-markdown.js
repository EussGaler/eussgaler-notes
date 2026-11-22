(() => {
  'use strict';
  const escapeAttr = value => encodeURIComponent(value);
  const engine = new marked.Marked({gfm:true,breaks:true});
  engine.use({extensions:[
    {
      name:'noteDisplayMath',level:'block',
      start(source){const indices=[source.indexOf('$$'),source.indexOf('\\[')].filter(i=>i>=0);return indices.length?Math.min(...indices):undefined;},
      tokenizer(source){
        const match=/^\$\$([\s\S]+?)\$\$(?:[ \t]*\n|$)/.exec(source)||/^\\\[([\s\S]+?)\\\](?:[ \t]*\n|$)/.exec(source);
        if(match)return {type:'noteDisplayMath',raw:match[0],tex:match[1].trim()};
      },
      renderer(token){return '<div class="note-tex" data-display="true" data-tex="'+escapeAttr(token.tex)+'"></div>';}
    },
    {
      name:'noteInlineMath',level:'inline',
      start(source){const indices=[source.indexOf('$'),source.indexOf('\\(')].filter(i=>i>=0);return indices.length?Math.min(...indices):undefined;},
      tokenizer(source){
        const match=/^\$((?:\\.|[^\\$\n])+?)\$(?!\$)/.exec(source)||/^\\\(([\s\S]+?)\\\)/.exec(source);
        if(match)return {type:'noteInlineMath',raw:match[0],tex:match[1].trim()};
      },
      renderer(token){return '<span class="note-tex" data-display="false" data-tex="'+escapeAttr(token.tex)+'"></span>';}
    }
  ]});
  function render(container,source){
    const html=engine.parse(source||'');
    container.innerHTML=DOMPurify.sanitize(html,{
      ALLOWED_TAGS:['p','br','strong','em','del','blockquote','ul','ol','li','pre','code','a','hr','table','thead','tbody','tr','th','td','h1','h2','h3','h4','h5','h6','span','div'],
      ALLOWED_ATTR:['href','title','class','data-tex','data-display','start']
    });
    for(const node of container.querySelectorAll('.note-tex[data-tex]')){
      katex.render(decodeURIComponent(node.dataset.tex),node,{
        displayMode:node.dataset.display==='true',throwOnError:false,strict:'ignore',trust:false,output:'htmlAndMathml'
      });
    }
    for(const link of container.querySelectorAll('a')){
      link.target='_blank';link.rel='noopener noreferrer';
    }
  }
  window.ReadingNoteRenderer={render};
})();
