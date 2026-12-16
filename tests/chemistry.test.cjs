// Chạy bằng node --test chemistry.test.cjs
const {test} = require("node:test");
const assert = require("node:assert/strict");
const {readFileSync,existsSync} = require("node:fs");
const {join} = require("node:path");
const {runInNewContext} = require("node:vm");
const root = existsSync(join(__dirname,"dist","index.html")) ? join(__dirname,"dist") : join(__dirname,"..");
const html = readFileSync(join(root,"index.html"),"utf8");
// Chỉ chạy dữ liệu và các hàm hóa học, bỏ phần giao diện cần trình duyệt.
const code = [...html.matchAll(/<script>([\s\S]*?)<\/script>/g)]
  .slice(0,2).map(match=>match[1]).join("\n");
const {elements,molarMass,balanceEquation} = runInNewContext(code+"\n({elements,molarMass,balanceEquation})");

test("Số hiệu, ký hiệu, phân bố electron và khối",()=>{
  assert.equal(elements.length,118);
  assert.equal(new Set(elements.map(e=>e.symbol)).size,118);
  elements.forEach((e,i)=>{
    assert.equal(e.z,i+1);
    assert.equal(e.shells.reduce((a,b)=>a+b),e.z,e.symbol);
    assert.match(e.block,/^[spdf]$/);
    assert.match(e.mass,/^(?:\d+(?:\.\d{1,4})?|\[\d+\])$/);
  });
  assert.deepEqual(["s","p","d","f"].map(block=>elements.filter(e=>e.block===block).length),[14,36,40,28]);
  assert.equal(elements.filter(e=>e.groupNumber===3).map(e=>e.symbol).join(","),"Sc,Y,La,Ac");
});

test("Đúng mốc dữ liệu bán kính và hóa trị",()=>{
  const find=symbol=>elements.find(e=>e.symbol===symbol);
  assert.equal(find("H").radius,31);
  assert.equal(find("Cl").radius,102);
  assert.equal(find("Fe").radius,132);
  assert.equal(find("Cs").radius,244);
  assert.equal(find("Cm").radius,169);
  assert.equal(find("Bk").radius,null);
  assert.equal(find("Fe").valence,"II, III");
  assert.equal(find("Og").valence,null);
});

test("Khối lượng mol, nhóm lồng nhau, chỉ số dưới và nước kết tinh",()=>{
  for (const [formula,expected] of Object.entries({
    H2O:18.015,"H₂SO₄":98.072,"Ca(OH)2":74.092,"Al₂(SO₄)₃":342.132,
    "CuSO₄·5H₂O":249.677,"K4[Fe(CN)6]":368.345,CH3COOH:60.052,
    CO:28.01,Co:58.933
  })) assert.equal(molarMass(formula).total,expected,formula);
  assert.equal(molarMass("CuSO4·5H2O").rows.find(r=>r.symbol==="O").count,9);
});

test("Báo lỗi với công thức sai hoặc thiếu dữ liệu khối lượng",()=>{
  for (const invalid of ["","2H2O","H0","Na01","Mg()2","K[]",")","Ca(OH","Na[Cl)","Xx","h2o",
    "H2O·","Cu·2","Na·0H","·H","CO2+","H2O.3","H999999999999","Og","TcO2"]) {
    assert.throws(()=>molarMass(invalid),undefined,invalid);
  }
});

test("Cân bằng theo tỉ lệ nguyên tối giản và bảo toàn từng nguyên tố",()=>{
  for (const [input,expected] of Object.entries({
    "Fe + O2 -> Fe2O3":"4,3,2",
    "4H₂ + 2O₂ → 4H₂O":"2,1,2",
    "C3H8+O2=CO2+H2O":"1,5,3,4",
    "Al+H2SO4=>Al2(SO4)3+H2":"2,3,1,3",
    "Ca(OH)2 + H3PO4 -> Ca3(PO4)2 + H2O":"3,2,1,6",
    "CuSO₄·5H₂O = CuSO4 + H2O":"1,1,5",
    "K4[Fe(CN)6] + FeCl3 -> Fe4[Fe(CN)6]3 + KCl":"3,4,1,12",
    "FeS2 + O2 -> Fe2O3 + SO2":"4,11,2,8",
    "AgNO3(aq) + NaCl(aq) -> AgCl(s) + NaNO3(aq)":"1,1,1,1",
    "KMnO4 + HCl -> KCl + MnCl2 + Cl2 + H2O":"2,16,2,2,5,8",
    "H999999997 + O999999999 -> H999999998O":"999999997000000002,999999997,999999996000000003"
  })) {
    const {terms,totals}=balanceEquation(input);
    assert.equal(terms.map(t=>t.coefficient).join(","),expected,input);
    for (const {left,right,symbol} of totals) assert.equal(left,right,input+" "+symbol);
  }
});

test("Báo lỗi khi nhập sai, không có nghiệm dương hoặc thiếu ràng buộc",()=>{
  for (const input of ["","H2 + O2","H2 ->","= H2","H2 = O2 = H2O","H2++O2=H2O",
    "H0 + O2 = H2O","h2 + O2 = H2O","Xx = Xx","Ca(OH2 = CaO + H2O","Fe + O2 = FeCl3",
    "H2O = H2O2","H2 + O2 = H2","H2 + H2O = O2","H2 + O2 = H2O + O2",
    "C + O2 = CO + CO2","Fe3+ + e- = Fe2+"]) {
    assert.throws(()=>balanceEquation(input),undefined,input);
  }
});
