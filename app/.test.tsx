// /app/page.test.tsx

import { render, screen } from '@testing-library/react'
import Page from './page.tsx' 
import { describe, it, expect } from 'vitest'
 
describe('Home Page', () => {
  it('應該要能正確渲染 "TeamOrder" 這段文字', () => {
    // 步驟 1: 渲染 (Render)
    render(<Page />)
 
    // 步驟 2: 查找 (Find)
    // 這裡我們用 'screen.getByText' 搭配正規表達式 (RegExp) 來查找
  const textElement = screen.getByText(/TeamOrder/i)
 
    // 步驟 3: 斷言 (Assert)
    expect(textElement).toBeInTheDocument()
  })
})
