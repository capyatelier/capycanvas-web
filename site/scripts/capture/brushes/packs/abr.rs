use psd_format::abr::{AbrSample, write_v6_folders};
use psd_format::descriptor::{Descriptor, Id, UnicodeString, Value};
use psd_format::patterns::PsdPattern;
use std::{env, fs, path::Path};

const TIP: u32 = 768;
const PAPER: u32 = 1024;
const PAPER_ID: &str = "5ca9b1a0-0000-4000-a000-000000000000";

fn text(words: &str) -> Value {
    Value::Text(UnicodeString::new_nul(words))
}

fn percent(value: f64) -> Value {
    Value::UnitFloat { unit: *b"#Prc", value }
}

fn vary(control: i32, floor: f64, jitter: f64) -> Value {
    Value::Descriptor(
        Descriptor::new("brVr")
            .with("bVTy", Value::Integer(control))
            .with("fStp", Value::Integer(25))
            .with("jitter", percent(jitter))
            .with("Mnm ", percent(floor)),
    )
}

fn main() {
    let args: Vec<String> = env::args().collect();
    let folder = Path::new(&args[1]);
    let gray = |name: &str| fs::read(folder.join(format!("{name}.gray"))).unwrap();
    let paper = PsdPattern {
        mode: 1,
        width: PAPER,
        height: PAPER,
        name: "paper".into(),
        id: PAPER_ID.into(),
        palette: None,
        depth: 8,
        channels: vec![gray("paper")],
        alpha: None,
    };
    let (mut samples, mut presets) = (Vec::new(), Vec::new());
    for (at, row) in fs::read_to_string(folder.join("brushes.tsv")).unwrap().lines().enumerate() {
        let cells: Vec<&str> = row.split('\t').collect();
        let number = |at: usize| cells[at].parse::<f64>().unwrap();
        let (angle, depth, spacing, loose, round, size) = (number(1), number(3), number(4), number(5), number(6), number(7));
        let id = format!("5ca9b1a0-0000-4000-8000-{at:012x}");
        samples.push(AbrSample { id: id.clone(), width: TIP, height: TIP, depth: 8, data: gray(cells[2]) });
        let tip = Descriptor::new("sampledBrush")
            .with("Dmtr", Value::UnitFloat { unit: *b"#Pxl", value: size })
            .with("Angl", Value::UnitFloat { unit: *b"#Ang", value: -angle })
            .with("Rndn", percent(round))
            .with("Spcn", percent(spacing))
            .with("Intr", Value::Boolean(true))
            .with("sampledData", text(&id));
        presets.push(
            Descriptor::new("brushPreset")
                .with("Nm  ", text(cells[0]))
                .with("Brsh", Value::Descriptor(tip))
                .with("useTipDynamics", Value::Boolean(true))
                .with("minimumDiameter", percent(4.0))
                .with("szVr", vary(2, 4.0, loose * 85.0))
                .with("angleDynamics", vary(0, 0.0, loose * 100.0))
                .with("useScatter", Value::Boolean(loose > 0.0))
                .with("scatterDynamics", vary(0, 0.0, loose * 160.0))
                .with("bothAxes", Value::Boolean(true))
                .with("Cnt ", percent(1.0))
                .with("usePaintDynamics", Value::Boolean(false))
                .with("useTexture", Value::Boolean(depth > 0.0))
                .with("Txtr", Value::Descriptor(Descriptor::new("Ptrn").with("Nm  ", text("paper")).with("Idnt", text(PAPER_ID))))
                .with("textureBlendMode", Value::Enumerated { type_id: Id::new("BlnM"), value: Id::new("Hght") })
                .with("textureDepth", percent(depth))
                .with("minimumDepth", percent(0.0))
                .with("textureDepthDynamics", vary(0, 0.0, 0.0))
                .with("textureScale", percent(100.0))
                .with("InvT", Value::Boolean(false))
                .with("TxtC", Value::Boolean(true))
                .with("Rpt ", Value::Boolean(false))
                .with("toolOptions", Value::Descriptor(Descriptor::new("PbTl").with("Opct", percent(100.0)).with("flow", percent(100.0)))),
        );
    }
    fs::write(&args[2], write_v6_folders(2, &samples, &[paper], &presets, &[], true).unwrap()).unwrap();
}
