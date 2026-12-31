from PIL import Image
U='/root/.claude/uploads/d5b18727-552a-52b9-8955-cf212c29769d/'
def L(h,rot=0):
    im=Image.open(U+h+'-image.jpg').convert('RGB')
    return im.rotate(rot,expand=True) if rot else im
def fit(im,box,size,name):
    im.crop(box).resize(size,Image.LANCZOS).save(name,quality=92)
def cover(im,size,name,ax=.5,ay=.5):
    W,H=im.size; r=size[0]/size[1]
    if W/H>r: w=int(H*r); x=int((W-w)*ax); box=(x,0,x+w,H)
    else: h=int(W/r); y=int((H-h)*ay); box=(0,y,W,y+h)
    fit(im,box,size,name)
F=(1080,1350)
fit(L('237dc1bc'),(0,0,1449,1811),F,'s01.jpg')
cover(L('0f99a5da'),(1000,500),'s02a.jpg',ay=.35)
cover(L('309530fc'),(1000,500),'s02b.jpg',ay=.6)
fit(L('ac5f3115',90),(0,0,1659,2074),F,'s03.jpg')
fit(L('9a65a284'),(0,0,1659,2074),F,'s05.jpg')
fit(L('e1e21839',90),(0,138,1659,2212),F,'s06.jpg')
cover(L('0b744b16'),(485,485),'s07a.jpg',ay=.55)
cover(L('6afc41b9'),(485,485),'s07b.jpg',ay=.55)
cover(L('6aeb2106',90),(485,485),'s07c.jpg',ay=.3)
cover(L('a4c8fb9c'),(485,485),'s07d.jpg',ax=.35)
fit(L('6658321f'),(0,125,1659,2199) if False else (0,138,1659,2212),F,'s08.jpg')
fit(L('6b72e447'),(442,0,1769,1659),F,'s09.jpg')
fit(L('090647ad'),(0,0,1659,2074),F,'s10.jpg')
