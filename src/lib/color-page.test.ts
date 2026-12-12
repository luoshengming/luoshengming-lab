import { fireEvent, render, screen, within } from '@testing-library/svelte';
import { expect, it, vi } from 'vitest';
import ColorStudio from '../routes/tools/color/+page.svelte';

vi.mock('#lib/tool-drafts.ts', () => ({ useDraft: () => ({ capture: () => {} }) }));
vi.mock(
  '#lib/components/ProjectHeading.svelte',
  () => import('./components/__fixtures__/IconStub.svelte'),
);
vi.mock('@lucide/svelte', async () => {
  const icon = (await import('./components/__fixtures__/IconStub.svelte')).default;
  return { ArrowDownUp: icon, Check: icon, Copy: icon, RotateCcw: icon, X: icon };
});

it('uses the same rounded color for conversion, preview, contrast and export', async () => {
  render(ColorStudio);
  const text = screen.getByRole('textbox', { name: '前景色' });
  const background = screen.getByRole('textbox', { name: '背景色' });
  await fireEvent.input(background, { target: { value: '#fff' } });
  await fireEvent.input(text, { target: { value: 'rgb(103 123 117)' } });
  const result = screen.getByRole('group', { name: '前景色转换结果' });
  expect(within(result).getByText('#677B75')).toBeInTheDocument();
  expect(screen.getByText('沿河去看日落').parentElement).toHaveStyle({
    color: 'rgb(103, 123, 117)',
  });
  expect(screen.getByLabelText('文字对比度')).toHaveTextContent('4.49:1');
  expect(screen.getByText('正文 AA 未通过')).toBeInTheDocument();
  expect(screen.getByText(/--ink: #677B75;/)).toBeInTheDocument();

  await fireEvent.input(text, { target: { value: 'rgba(0,0,0,.5)' } });
  expect(screen.queryByLabelText('文字对比度')).not.toBeInTheDocument();
  expect(screen.queryByText(/--ink:/)).not.toBeInTheDocument();
  expect(text).toHaveAttribute('aria-invalid', 'true');
  await fireEvent.input(screen.getByLabelText('选择前景色'), { target: { value: '#000000' } });
  expect(text).toHaveValue('#000000');
  expect(screen.getByLabelText('文字对比度')).toHaveTextContent('21.00:1');
});
