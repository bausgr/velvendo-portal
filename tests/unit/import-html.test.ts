import { describe, expect, it } from 'vitest'
import { cleanBody, extractBody, extractMenu } from '../../scripts/import/html.js'

describe('cleanBody', () => {
  it('keeps only p, br and strong, without attributes', () => {
    expect(cleanBody('<p class="x">a<script>b()</script><a href="y">c</a><br /></p><!-- d -->')).toBe('<p>ac<br></p>')
  })
  it('is empty when there is no text', () => expect(cleanBody('<p>&nbsp;</p>')).toBe(''))
  it('escapes a stray "<" so it cannot start a tag', () => expect(cleanBody('a <<img src=x onerror=y> b')).toBe('a &lt; b'))
})

describe('extractBody', () => {
  it('returns the text block', () => expect(extractBody('<div class="txt"> <p>hi</p> </div><p>x</p>').trim()).toBe('<p>hi</p>'))
  it('joins every text block whatever its attributes, dropping repeats and empty ones', () => {
    const page = `<div id="txt1" class="txt"> one </div>
      <div style="display:none"; class="txt" id="txt2">two<br /></div>
      <div class="txt" id="txt3" style="display:none"> two<br /> </div>
      <div class="txt" id="txt4" style="display:">&nbsp;</div>`
    expect(cleanBody(extractBody(page))).toBe('<p> one </p> <p>two<br></p>')
  })
  it('does not nest paragraphs when blocks already have them', () => {
    expect(cleanBody(extractBody('<div class="txt"><p>a</p></div><div id="t" class="txt">b</div>'))).toBe('<p>a</p> <p>b</p>')
  })
  it('is empty without a text block', () => expect(extractBody('<p>x</p>')).toBe(''))
})

describe('extractMenu', () => {
  const page = `<div class="submenu">
    <p><span style="font-weight:bold" id="a">Group &quot;one&quot; </span><a href="s-one.html" ><img src="a.gif"></a></p>
    <p><span>Group two</span> <a href="s-two.html"><img src="a.gif"></a></p>
  </div></td>
  <td><div id="other" style="display:none" class="subsubmenu"><a href="#">Hidden</a></div>
  <div id="x" class="subsubmenu">
    <a href="s-one-a.html" >First</a>
    <span class="subsubmenu-selected" >Me </span>
  </div></td>`

  it('reads left labels that are not in a span, and drops empty links', () => {
    const left = `<div class="submenu">first<a href="s-a.html"><img src="a.gif"></a><p>Second <br />
      part<a href="s-b.html"><img src="a.gif"></a><a href="s-c.html" ></a></p></div>`
    expect(extractMenu(left, 's')).toEqual([{ name: 's-a', title: 'first' }, { name: 's-b', title: 'Second part' }])
  })

  it('lists left and middle entries in order, with the current page', () => {
    expect(extractMenu(page, 's-one-b')).toEqual([
      { name: 's-one', title: 'Group "one"' },
      { name: 's-two', title: 'Group two' },
      { name: 's-one-a', title: 'First' },
      { name: 's-one-b', title: 'Me' },
    ])
  })
})
