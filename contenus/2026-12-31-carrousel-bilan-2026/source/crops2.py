from PIL import Image
U='/root/.claude/uploads/d5b18727-552a-52b9-8955-cf212c29769d/'
def L(h,rot=0,ext='jpg'):
    im=Image.open(h if '/' in h else U+h+'-image.'+ext).convert('RGB')
    return im.rotate(rot,expand=True) if rot else im
def fit(im,box,size,name): im.crop(box).resize(size,Image.LANCZOS).save(name,quality=92)
def cover(im,size,name,ax=.5,ay=.5):
    W,H=im.size; r=size[0]/size[1]
    if W/H>r: w=int(H*r); x=int((W-w)*ax); box=(x,0,x+w,H)
    else: h=int(W/r); y=int((H-h)*ay); box=(0,y,W,y+h)
    fit(im,box,size,name)
F=(1080,1350)
fit(L('fc73efdb'),(0,300,1449,2111),F,'t01.jpg')
fit(L('3c34fd9a'),(0,300,1080,1272),(1000,900),'t02.jpg')
cover(L('6b7d1804',ext='png'),(860,860),'t03.jpg')
cover(L('65360b8b'),(500,760),'t04a.jpg',ay=.3)
fit(L('6b026b96'),(96,1206,984,1740),(480,289),'t04b.jpg')
cover(L('3f7c6d31'),(1000,500),'t06a.jpg',ay=.35)
cover(L('383f1707',270),(480,450),'t06b.jpg',ay=.35)
fit(L('818bd1ef'),(0,0,1638,2048),F,'t07.jpg')
cover(L('72930dd6'),(1000,460),'t08a.jpg',ax=.45)
cover(L('e1e21839',90),(1000,480),'t08b.jpg',ay=.55)
cover(L('da0d4d60'),(320,520),'t09a.jpg',ay=.6)
cover(L('838d54db'),(320,520),'t09b.jpg',ay=.5)
cover(L('88d3132e'),(320,520),'t09c.jpg',ay=.5)
cover(L('./candle.png'),(490,400),'t09d.jpg',ay=.3)
cover(L('0b744b16'),(490,400),'t09e.jpg',ay=.6)
