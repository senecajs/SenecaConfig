/* Copyright © 2024 Seneca Project Contributors, MIT License. */

import { describe, test } from 'node:test'
import assert from 'node:assert/strict'

import Seneca from 'seneca'
// import SenecaMsgTest from 'seneca-msg-test'
// import { Maintain } from '@seneca/maintain'

import ConfigDoc from '../src/ConfigDoc'
import Config from '../src/Config'


describe('Config', () => {
  test('load-plugin', async () => {
    assert.notEqual(ConfigDoc, undefined)
    const seneca = Seneca({ legacy: false })
      .test()
      .use('@seneca/entity')
      .use(Config)
    await seneca.ready()
  })


  test('canon', async () => {
    const seneca = makeSeneca({ canon: { zone: 'z0', base: 'b0', name: 'n0' } })

    const res0 = await seneca.post('sys:config,init:val,key:a,val:1')
    assert.partialDeepStrictEqual(res0, { ok: true, key: 'a', val: 1 })

    // The entries are stored under the canon given in the options.
    const entry = await seneca.entity('z0/b0/n0').load$('a')
    assert.partialDeepStrictEqual(entry, { id: 'a', key: 'a', val: 1 })
    assert.equal(await seneca.entity('sys/config').load$('a'), null)

    const res1 = await seneca.post('sys:config,get:val,key:a')
    assert.partialDeepStrictEqual(res1, { ok: true, key: 'a', val: 1 })
  })


  test('basic', async () => {
    const seneca = makeSeneca()

    const res0 = await seneca.post('sys:config,init:val,key:a,val:1')
    // console.log('res0', res0)
    assert.partialDeepStrictEqual(res0, { ok: true, key: 'a', val: 1, entry: { key: 'a', val: 1 } })

    // console.dir(await seneca.post('role:mem-store,cmd:dump'),{depth:null})

    const res1 = await seneca.post('sys:config,get:val,key:a')
    // console.log('res1', res1)
    assert.partialDeepStrictEqual(res1, { ok: true, key: 'a', val: 1, entry: { key: 'a', val: 1 } })

    const res2 = await seneca.post('sys:config,set:val,key:a,val:2')
    // console.log('res2', res2)
    assert.partialDeepStrictEqual(res2, { ok: true, key: 'a', val: 2, entry: { key: 'a', val: 2 } })

    const res3 = await seneca.post('sys:config,init:val,key:a')
    // console.log('res3', res3)
    assert.partialDeepStrictEqual(res3, { ok: false, why: 'key-exists' })

    const res4 = await seneca.post('sys:config,set:val,key:b')
    // console.log('res4', res4)
    assert.partialDeepStrictEqual(res4, { ok: false, why: 'key-not-found' })

    const res5 = await seneca.post('sys:config,get:val,key:c')
    // console.log('res5', res5)
    assert.partialDeepStrictEqual(res5, { ok: false, key: 'c', val: undefined, entry: undefined })

    const res6 = await seneca.post('sys:config,list:val')
    // console.log('res6', res6)
    assert.partialDeepStrictEqual(res6, {
      ok: true,
      list: [{ key: 'a', val: 2, id: 'a' }]
    })
    assert.equal(res6.list.length, 1)

    const res7 = await seneca.post('sys:config,init:val,key:d,val:4')
    // console.log('res7', res7)
    assert.partialDeepStrictEqual(res7, { ok: true, key: 'd', val: 4, entry: { key: 'd', val: 4 } })

    const res8 = await seneca.post('sys:config,list:val')
    // console.log('res8', res8)
    assert.partialDeepStrictEqual(res8, {
      ok: true,
      list: [{ key: 'a', val: 2, id: 'a' }, { key: 'd', val: 4, id: 'd' }]
    })
    assert.equal(res8.list.length, 2)

  })


  test('init', async () => {
    const seneca = makeSeneca()

    const res0 = await seneca.post('sys:config,init:val,key:a,val:1')
    assert.partialDeepStrictEqual(res0, { ok: true, key: 'a', val: 1, entry: { key: 'a', val: 1 } })

    const res0a = await seneca.post('sys:config,get:val,key:a')
    assert.partialDeepStrictEqual(res0a, { ok: true, key: 'a', val: 1, entry: { key: 'a', val: 1 } })


    const res1 = await seneca.post('sys:config,init:val,key:a,val:2')
    assert.partialDeepStrictEqual(res1, { ok: false, why: 'key-exists' })

    const res1a = await seneca.post('sys:config,get:val,key:a')
    assert.partialDeepStrictEqual(res1a, { ok: true, key: 'a', val: 1, entry: { key: 'a', val: 1 } })


    // Do not overwrite existing

    const res2 = await seneca.post('sys:config,init:val,key:a,val:3,existing:true')
    assert.partialDeepStrictEqual(res2, {
      ok: true, why: 'existing',
      key: 'a', val: 1, entry: { key: 'a', val: 1 }
    })

    const res2a = await seneca.post('sys:config,get:val,key:a')
    assert.partialDeepStrictEqual(res2a, { ok: true, key: 'a', val: 1, entry: { key: 'a', val: 1 } })

  })


  test('moreparts', async () => {
    const seneca = makeSeneca({ numparts: 16 })

    const res0 = await seneca.post('sys:config,init:val,key:a.b,val:1')
    // console.log('res0', res0)
    assert.partialDeepStrictEqual(res0, {
      ok: true,
      key: 'a.b',
      val: 1,
      entry: {
        key: 'a.b',
        val: 1,
        p0: 'a',
        p1: 'a.b',
        p2: 'a.b.',
        id: 'a.b'
      }
    })

    const res1 = await seneca.post('sys:config,init:val,key:a.c,val:2')
    // console.log('res1', res1)
    assert.partialDeepStrictEqual(res1, {
      ok: true,
      key: 'a.c',
      val: 2,
      entry: {
        key: 'a.c',
        val: 2,
        p0: 'a',
        p1: 'a.c',
        p2: 'a.c.',
        id: 'a.c'
      }
    })

    const res2 = await seneca.post('sys:config,list:val')
    //console.log('res2', res2)
    assert.partialDeepStrictEqual(res2, {
      ok: true,
      list: [
        {
          key: 'a.b',
          val: 1,
          p0: 'a',
          p1: 'a.b',
          p2: 'a.b.',
          id: 'a.b'
        },
        {
          key: 'a.c',
          val: 2,
          p0: 'a',
          p1: 'a.c',
          p2: 'a.c.',
          id: 'a.c'
        }
      ]
    })
    assert.equal(res2.list.length, 2)

    const res3 = await seneca.post('sys:config,map:val,prefix:a')
    // console.log('res3', res3)
    assert.partialDeepStrictEqual(res3, {
      ok: true,
      list: [
        {
          key: 'a.b',
          val: 1,
          p0: 'a',
          p1: 'a.b',
          p2: 'a.b.',
          id: 'a.b'
        },
        {
          key: 'a.c',
          val: 2,
          p0: 'a',
          p1: 'a.c',
          p2: 'a.c.',
          id: 'a.c'
        }
      ],
      map: { 'a.b': 1, 'a.c': 2 }
    })
    assert.equal(res3.list.length, 2)

    const res4 = await seneca.post('sys:config,init:val,key:a.b.c.d,val:3')
    // console.log('res0', res0)
    assert.partialDeepStrictEqual(res4, {
      ok: true,
      key: 'a.b.c.d',
      val: 3,
      entry: {
        key: 'a.b.c.d',
        val: 3,
        p0: 'a',
        p1: 'a.b',
        p2: 'a.b.c',
        id: 'a.b.c.d'
      }
    })

    const res5 = await seneca.post('sys:config,map:val,prefix:a.b.c')
    // console.log('res5', res5)
    assert.partialDeepStrictEqual(res5, {
      ok: true,
      list: [{
        key: 'a.b.c.d',
        val: 3,
        p0: 'a',
        p1: 'a.b',
        p2: 'a.b.c',
        id: 'a.b.c.d'
      }],
      map: { 'a.b.c.d': 3 }
    })
    assert.equal(res5.list.length, 1)
  })


  test('parts', async () => {
    const seneca = makeSeneca()

    const res0 = await seneca.post('sys:config,init:val,key:a.b,val:1')
    // console.log('res0', res0)
    assert.partialDeepStrictEqual(res0, {
      ok: true,
      key: 'a.b',
      val: 1,
      entry: {
        key: 'a.b',
        val: 1,
        p0: 'a',
        p1: 'a.b',
        p2: 'a.b.',
        id: 'a.b'
      }
    })

    const res1 = await seneca.post('sys:config,init:val,key:a.c,val:2')
    // console.log('res1', res1)
    assert.partialDeepStrictEqual(res1, {
      ok: true,
      key: 'a.c',
      val: 2,
      entry: {
        key: 'a.c',
        val: 2,
        p0: 'a',
        p1: 'a.c',
        p2: 'a.c.',
        id: 'a.c'
      }
    })

    const res2 = await seneca.post('sys:config,list:val')
    //console.log('res2', res2)
    assert.partialDeepStrictEqual(res2, {
      ok: true,
      list: [
        {
          key: 'a.b',
          val: 1,
          p0: 'a',
          p1: 'a.b',
          p2: 'a.b.',
          id: 'a.b'
        },
        {
          key: 'a.c',
          val: 2,
          p0: 'a',
          p1: 'a.c',
          p2: 'a.c.',
          id: 'a.c'
        }
      ]
    })
    assert.equal(res2.list.length, 2)

    const res3 = await seneca.post('sys:config,map:val,prefix:a')
    // console.log('res3', res3)
    assert.partialDeepStrictEqual(res3, {
      ok: true,
      list: [
        {
          key: 'a.b',
          val: 1,
          p0: 'a',
          p1: 'a.b',
          p2: 'a.b.',
          id: 'a.b'
        },
        {
          key: 'a.c',
          val: 2,
          p0: 'a',
          p1: 'a.c',
          p2: 'a.c.',
          id: 'a.c'
        }
      ],
      map: { 'a.b': 1, 'a.c': 2 }
    })
    assert.equal(res3.list.length, 2)

    const res4 = await seneca.post('sys:config,init:val,key:a.b.c.d,val:3')
    // console.log('res0', res0)
    assert.partialDeepStrictEqual(res4, {
      ok: true,
      key: 'a.b.c.d',
      val: 3,
      entry: {
        key: 'a.b.c.d',
        val: 3,
        p0: 'a',
        p1: 'a.b',
        p2: 'a.b.c',
        id: 'a.b.c.d'
      }
    })

    const res5 = await seneca.post('sys:config,map:val,prefix:a.b.c')
    // console.log('res5', res5)
    assert.partialDeepStrictEqual(res5, {
      ok: true,
      list: [{
        key: 'a.b.c.d',
        val: 3,
        p0: 'a',
        p1: 'a.b',
        p2: 'a.b.c',
        id: 'a.b.c.d'
      }],
      map: { 'a.b.c.d': 3 }
    })
    assert.equal(res5.list.length, 1)
  })


  test('more-parts', async () => {
    const seneca = makeSeneca({ numparts: 16 })

    const res0 = await seneca.post('sys:config,init:val,key:a.b,val:1')
    // console.log('res0', res0)
    assert.partialDeepStrictEqual(res0, {
      ok: true,
      key: 'a.b',
      val: 1,
      entry: {
        key: 'a.b',
        val: 1,
        p0: 'a',
        p1: 'a.b',
        p2: 'a.b.',
        id: 'a.b'
      }
    })

    const res1 = await seneca.post('sys:config,init:val,key:a.c,val:2')
    // console.log('res1', res1)
    assert.partialDeepStrictEqual(res1, {
      ok: true,
      key: 'a.c',
      val: 2,
      entry: {
        key: 'a.c',
        val: 2,
        p0: 'a',
        p1: 'a.c',
        p2: 'a.c.',
        id: 'a.c'
      }
    })

    const res2 = await seneca.post('sys:config,list:val')
    //console.log('res2', res2)
    assert.partialDeepStrictEqual(res2, {
      ok: true,
      list: [
        {
          key: 'a.b',
          val: 1,
          p0: 'a',
          p1: 'a.b',
          p2: 'a.b.',
          id: 'a.b'
        },
        {
          key: 'a.c',
          val: 2,
          p0: 'a',
          p1: 'a.c',
          p2: 'a.c.',
          id: 'a.c'
        }
      ]
    })
    assert.equal(res2.list.length, 2)

    const res3 = await seneca.post('sys:config,map:val,prefix:a')
    // console.log('res3', res3)
    assert.partialDeepStrictEqual(res3, {
      ok: true,
      list: [
        {
          key: 'a.b',
          val: 1,
          p0: 'a',
          p1: 'a.b',
          p2: 'a.b.',
          id: 'a.b'
        },
        {
          key: 'a.c',
          val: 2,
          p0: 'a',
          p1: 'a.c',
          p2: 'a.c.',
          id: 'a.c'
        }
      ],
      map: { 'a.b': 1, 'a.c': 2 }
    })
    assert.equal(res3.list.length, 2)

    const res4 = await seneca.post('sys:config,init:val,key:a.b.c.d,val:3')
    // console.log('res0', res0)
    assert.partialDeepStrictEqual(res4, {
      ok: true,
      key: 'a.b.c.d',
      val: 3,
      entry: {
        key: 'a.b.c.d',
        val: 3,
        p0: 'a',
        p1: 'a.b',
        p2: 'a.b.c',
        id: 'a.b.c.d'
      }
    })

    const res5 = await seneca.post('sys:config,map:val,prefix:a.b.c')
    // console.log('res5', res5)
    assert.partialDeepStrictEqual(res5, {
      ok: true,
      list: [{
        key: 'a.b.c.d',
        val: 3,
        p0: 'a',
        p1: 'a.b',
        p2: 'a.b.c',
        id: 'a.b.c.d'
      }],
      map: { 'a.b.c.d': 3 }
    })
    assert.equal(res5.list.length, 1)
  })


  test('fewer-parts', async () => {
    const seneca = makeSeneca({ numparts: 2 })

    const res0 = await seneca.post('sys:config,init:val,key:a.b,val:1')
    // console.log('res0', res0)
    assert.partialDeepStrictEqual(res0, {
      ok: true,
      key: 'a.b',
      val: 1,
      entry: {
        key: 'a.b',
        val: 1,
        p0: 'a',
        id: 'a.b'
      }
    })

    const res1 = await seneca.post('sys:config,init:val,key:a.c,val:2')
    // console.log('res1', res1)
    assert.partialDeepStrictEqual(res1, {
      ok: true,
      key: 'a.c',
      val: 2,
      entry: {
        key: 'a.c',
        val: 2,
        p0: 'a',
        id: 'a.c'
      }
    })

    const res2 = await seneca.post('sys:config,list:val')
    //console.log('res2', res2)
    assert.partialDeepStrictEqual(res2, {
      ok: true,
      list: [
        {
          key: 'a.b',
          val: 1,
          p0: 'a',
          id: 'a.b'
        },
        {
          key: 'a.c',
          val: 2,
          p0: 'a',
          id: 'a.c'
        }
      ]
    })
    assert.equal(res2.list.length, 2)

    const res3 = await seneca.post('sys:config,map:val,prefix:a')
    // console.log('res3', res3)
    assert.partialDeepStrictEqual(res3, {
      ok: true,
      list: [
        {
          key: 'a.b',
          val: 1,
          p0: 'a',
          id: 'a.b'
        },
        {
          key: 'a.c',
          val: 2,
          p0: 'a',
          id: 'a.c'
        }
      ],
      map: { 'a.b': 1, 'a.c': 2 }
    })
    assert.equal(res3.list.length, 2)

    const res4 = await seneca.post('sys:config,init:val,key:a.b.c.d,val:3')
    // console.log('res0', res0)
    assert.partialDeepStrictEqual(res4, {
      ok: true,
      key: 'a.b.c.d',
      val: 3,
      entry: {
        key: 'a.b.c.d',
        val: 3,
        p0: 'a',
        id: 'a.b.c.d'
      }
    })

    const res5 = await seneca.post('sys:config,map:val,prefix:a.b.c')
    // console.log('res5', res5)
    assert.partialDeepStrictEqual(res5, {
      ok: true,
      list: [],
      map: {}
    })
    assert.equal(res5.list.length, 0)

    const res6 = await seneca.post('sys:config,map:val,prefix:a')
    // console.log('res6', res6)
    assert.partialDeepStrictEqual(res6, {
      ok: true,
      list: [
        {
          id: 'a.b',
          key: 'a.b',
          p0: 'a',
          val: 1,
        },
        {
          id: 'a.c',
          key: 'a.c',
          p0: 'a',
          val: 2,
        },
        {
          id: 'a.b.c.d',
          key: 'a.b.c.d',
          p0: 'a',
          val: 3,
        }
      ],
      map: { 'a.b': 1, 'a.c': 2, 'a.b.c.d': 3 }
    })
    assert.equal(res6.list.length, 3)


  })

})


function makeSeneca(opts: any = {}): any {
  const seneca = Seneca({ legacy: false })
    .test()
    .use('@seneca/entity')
    .use(Config, opts)
  return seneca
}
