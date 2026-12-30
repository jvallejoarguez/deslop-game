extends Control
# The pause menu.
func _ready():
	$Title.text = "Paused"
	$Subtitle.text = "You are allowed to pause the game. This will not delete your save file."
	$Footer.text = "Press ESC to resume. Press E to select."
	$Version.text = "The menu now correctly shows your health"
