B="M44 315C55 302 68 292 80 272C94 240 110 220 134 211C170 198 220 197 280 197L440 197C500 197 530 200 548 208L580 225C620 250 660 285 707 330C780 350 880 385 905 405C918 415 922 428 926 440C936 460 946 465 951 480C960 500 963 515 960 535C957 570 956 600 950 610C940 624 900 626 860 634C790 652 750 666 700 674C650 688 600 691 540 689L500 680L488 650C486 610 480 570 465 535C448 500 425 482 392 482C365 485 347 505 343 540C338 570 335 595 336 612L120 512C108 500 108 470 104 450C100 410 85 385 68 384C52 388 48 410 47 432L43 446C33 435 32 425 34 410C38 390 36 365 38 340z"
def spokes(n,a,b,w0,w1):
    import math; o=''
    for k in range(n):
        t=2*math.pi*k/n-math.pi/2; c,s=math.cos(t),math.sin(t); f=lambda r,w:f'{r*c-w*s:.1f} {r*s+w*c:.1f}'
        o+=f'M{f(a,-w0)}L{f(b,-w1)} {f(b,w1)} {f(a,w0)}z'
    return o
sq=f'<path d="{spokes(5,8,54,5,8)}"/><circle r="10"/>'
slats=''.join(f'M{726+i*3.5:.0f} {502+i*20} L{929-i*2.5:.0f} {472+i*19}' for i in range(6))
open('audi.svg','w').write(f'''<symbol id="audi" viewBox="22 185 950 560" overflow="visible">
<g stroke-linejoin="round" stroke-linecap="round" stroke="#14204a" stroke-width="8.500">
<path d="M46 400 66 382 100 400 116 510 336 612 334 560 350 495 392 480 450 500 500 680 420 660 200 590 130 560 52 450z" fill="#0d1226" stroke="none"/>
<ellipse cx="120" cy="490" rx="36" ry="72" fill="#1c2136"/><ellipse cx="84" cy="488" rx="33" ry="78" fill="#2b3048"/>
<ellipse cx="462" cy="620" rx="62" ry="106" fill="#1c2136"/><ellipse cx="418" cy="619" rx="80" ry="112" fill="#2b3048"/>
<g stroke-width="5"><ellipse cx="80" cy="488" rx="22" ry="58" fill="#3f4863"/><ellipse cx="424" cy="622" rx="62" ry="84" fill="#3f4863"/></g>
<g fill="#dfe5ef" stroke="none"><g transform="translate(424 622) scale(1.08 1.48)">{sq}</g><g transform="translate(80 488) scale(.38 1.02)">{sq}</g></g>
<path d="{B}" fill="#fbfcff"/><clipPath id="ca"><path d="{B}"/></clipPath>
<g clip-path="url(#ca)" stroke="none">
<path d="M30 322C200 350 350 395 500 445L510 500 470 540 520 700 30 640z" fill="#dde4f1"/><path d="M105 475 340 585 340 630 100 520z" fill="#bcc7dc"/>
<path d="M465 535C560 560 640 566 715 575L760 700 480 700z" fill="#e3e9f4"/><path d="M485 640C600 672 760 660 965 590L965 700 485 700z" fill="#c6d0e2"/>
<path d="M378 354C480 350 600 344 703 334 760 352 800 372 840 395 700 390 540 400 420 392z" fill="#e9eef7"/>
</g>
<g fill="none" stroke-width="5"><path d="M192 330C188 380 190 440 194 498"/><path d="M322 372C318 430 320 500 322 572"/><path d="M345 345 366 339"/><path d="M376 353C368 380 380 385 420 400 470 420 520 440 548 454M702 472C780 464 850 455 908 446"/><path d="M462 534 512 504"/></g>
<path d="M120 472 131 467 304 550 320 574 150 502z" fill="#8a94aa" stroke-width="5"/>
<path d="M132 213C165 201 235 198 296 214" fill="none" stroke="#8a94aa" stroke-width="7"/>
<path d="M80 297C95 265 110 240 130 230 160 221 205 218 245 220 285 225 302 245 316 275 330 305 342 340 345 364L320 358 200 326z" fill="#1b2340" stroke-width="7"/>
<g stroke="none"><path d="M92 293C104 266 118 244 136 235L154 230 122 300z" fill="#63aede"/><path d="M134 303 164 228C186 225 210 225 228 226L204 321z" fill="#63aede"/><path d="M218 325 245 227C278 230 292 247 304 270L312 300 312 349z" fill="#63aede"/><path d="M319 316 337 358 320 353z" fill="#63aede"/><path d="M178 227 200 226 172 312 150 306zM262 230 282 240 258 336 236 330z" fill="#a9dcf6"/></g>
<path d="M318 234C400 225 500 223 578 228 620 255 670 300 703 332 600 345 480 351 378 353 366 345 355 330 345 305z" fill="#1b2340" stroke-width="7"/>
<path d="M334 242C420 233 500 232 572 236 610 260 648 294 676 322 580 332 480 338 386 340 372 330 366 315 358 296z" fill="#63aede" stroke="none"/><path d="M400 236 480 233 560 333 480 338zM510 233 538 234 632 327 598 330z" fill="#a9dcf6" stroke="none"/>
<path d="M440 344 540 326 600 334M590 338 680 322" fill="none" stroke-width="6"/>
<path d="M226 344C228 355 236 358 280 360L305 368 319 362 304 342z" fill="#262c42" stroke-width="5.500"/><path d="M226 343C228 325 245 314 275 314 292 315 302 325 306 343z" fill="#fff" stroke-width="5.500"/>
<g fill="#fff" stroke-width="4.500"><rect x="98" y="347" width="19" height="12" rx="6" transform="rotate(14 98 347)"/><rect x="195" y="376" width="24" height="13" rx="6" transform="rotate(14 195 376)"/></g>
<path d="M44 315C39 322 38 332 38 346L44 344C45 332 46 325 50 318z" fill="#d6303c" stroke-width="4.500"/>
<path d="M498 453 702 473 680 517 580 512C540 508 520 500 510 480z" fill="#3a4560" stroke-width="6"/><path d="M512 463 530 489 590 492 575 470 602 493 672 497 662 507 528 499z" fill="#fff" stroke="none"/><path d="M620 474 692 480 684 490 630 486z" fill="#93a3bd" stroke="none"/>
<path d="M922 428C935 440 942 460 940 474L930 472C928 455 922 440 922 428z" fill="#8d9ab3" stroke-width="5.500"/>
<path d="M716 472 908 447 938 492C940 530 930 580 918 604L745 638C735 625 720 560 706 533z" fill="#c9d1de" stroke-width="6"/><path d="M727 479 903 456 930 497C930 530 921 572 912 594L750 626C740 608 729 570 717 530z" fill="#1b2340" stroke="none"/>
<path d="{slats}" fill="none" stroke="#c9d1de" stroke-width="5"/><ellipse cx="833" cy="492" rx="24" ry="13" fill="#e6ebf3" stroke-width="5"/>
<path d="M552 581 690 590 722 640 732 655 560 655C540 645 530 635 531 625z" fill="#1b2340" stroke-width="5"/><path d="M548 607 700 612M540 630 712 634" stroke="#59637a" stroke-width="4" fill="none"/>
<path d="M735 654 930 612 936 604 748 641z" fill="#1b2340" stroke="none"/><path d="M944 545 957 533C957 562 950 590 937 600z" fill="#1b2340" stroke="none"/>
<path d="M781 577 899 557 899 594 782 613z" fill="#fff" stroke-width="5.500"/>
<path d="M246 198 252 186 258 198z" fill="#fff" stroke-width="4"/>
</g></symbol>''')
