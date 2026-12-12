<span class="brand-mark" aria-hidden="true"><i></i><i></i><i></i></span>

<style>
  .brand-mark {
    position: relative;
    display: inline-block;
    width: 33px;
    height: 36px;
    flex: none;
  }
  i {
    position: absolute;
    left: 5px;
    width: 23px;
    height: 23px;
    border-radius: 6px;
    transform: scaleY(0.7) rotate(-45deg);
    box-shadow: inset 0 0 0 1px rgb(255 255 255 / 0.5);
  }
  i:first-child {
    top: 12px;
    background: linear-gradient(125deg, #6678ef, #6250c8);
  }
  i:nth-child(2) {
    top: 7px;
    background: linear-gradient(125deg, #9db8ff, #8a70e9);
  }
  i:last-child {
    top: 2px;
    background: linear-gradient(135deg, #d9dcff, #a99df4);
  }
  @media (prefers-reduced-motion: no-preference) {
    i {
      transition: translate 240ms cubic-bezier(0.2, 0.85, 0.3, 1.3);
    }
    :global(.brand:is(:hover, :focus-visible)) i:first-child {
      translate: 0 3px;
    }
    :global(.brand:is(:hover, :focus-visible)) i:last-child {
      translate: 0 -3px;
    }
  }
</style>
