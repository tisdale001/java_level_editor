import java.awt.image.BufferedImage;
import java.lang.reflect.*;
import java.nio.file.*;
import java.util.*;
public class CeilingBeePotCheck {
 @SuppressWarnings("unchecked") public static void main(String[] args) throws Exception {
  LevelEditor editor=new LevelEditor();
  Field tilesField=LevelEditor.class.getDeclaredField("beastieTileArr");tilesField.setAccessible(true);
  ArrayList<BeastieTile> tiles=(ArrayList<BeastieTile>)tilesField.get(editor);
  if(tiles.size()!=72||tiles.get(36).getID()!=36||tiles.get(71).getID()!=71)throw new AssertionError("palette IDs");
  BufferedImage floor=tiles.get(36).getImage(),ceiling=tiles.get(71).getImage();
  for(int y=0;y<floor.getHeight();y++)for(int x=0;x<floor.getWidth();x++)if(floor.getRGB(x,y)!=ceiling.getRGB(x,floor.getHeight()-1-y))throw new AssertionError("flip");
  LevelTileGridPanel panel=new LevelTileGridPanel(editor,10,20,32,32);
  editor.beastieGridPanel=new BeastieGridPanel(editor,panel,tiles,10,32,32);
  Field mapField=LevelTileGridPanel.class.getDeclaredField("beastieNamesToConstantsMap");mapField.setAccessible(true);
  ArrayList<Integer> ids=((HashMap<String,ArrayList<Integer>>)mapField.get(panel)).get("BeePots");
  if(!ids.equals(new ArrayList<>(Arrays.asList(36,71))))throw new AssertionError("category");
  ArrayList<PlacedBeastieTile> placed=new ArrayList<>();placed.add(new PlacedBeastieTile(32,64,36,floor));placed.add(new PlacedBeastieTile(160,32,71,ceiling));
  String dest=".cache/ceiling-beepot-check/";
  new BeastieFileWriter().saveBeastiesToFile(placed,"check.lvl","BeePots",32,32,ids,dest);
  Method load=LevelTileGridPanel.class.getDeclaredMethod("loadBeastiesFromFile",String.class,String.class,String.class);load.setAccessible(true);load.invoke(panel,dest,"check.lvl","BeePots");
  Field placedField=LevelTileGridPanel.class.getDeclaredField("placedBeastieTileArr");placedField.setAccessible(true);
  ArrayList<PlacedBeastieTile> loaded=(ArrayList<PlacedBeastieTile>)placedField.get(panel);
  if(loaded.size()!=2||loaded.get(1).id!=71||loaded.get(1).image.getWidth(null)!=128||loaded.get(1).image.getHeight(null)!=32)throw new AssertionError("reload footprint");
  new BeastieFileWriter().saveBeastiesToFile(loaded,"roundtrip.lvl","BeePots",32,32,ids,dest);
  if(!Files.readString(Path.of(dest,"BeePots/checkBeePots.txt")).equals(Files.readString(Path.of(dest,"BeePots/roundtripBeePots.txt"))))throw new AssertionError("roundtrip");
  System.out.println("PASS: unchanged IDs; exact vertical flip; type36/71 save/load roundtrip;4x1 footprint.");
 }
}
