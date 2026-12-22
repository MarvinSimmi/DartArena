const js=require('fs').readFileSync('public/index.html','utf8').split('<script type=module>')[1].split('</script>')[0]
const elements={},window={},location={protocol:'file:'},localStorage={},document={body:{style:{setProperty(){}}},getElementById:k=>elements[k]??={close(){},showModal(){},querySelector(){return this},value:''}}
eval(js+`
if(!root.innerHTML.includes('5 von 15'))throw Error()
window.go(1); edit(5);$('legs0').value='3';$('legs1').value='1'
modal.onsubmit({preventDefault(){}})
window.go(0)
if(!root.innerHTML.includes('6 von 15'))throw Error()
console.log('demo ok')`)
